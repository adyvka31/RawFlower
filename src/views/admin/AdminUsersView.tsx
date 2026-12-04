'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { UserController } from '@/controllers/User.controller';
import { formatCurrency, formatDate } from '@/lib/format';
import { OrderModel, type Order, type User, type UserRole } from '@/models';
import styles from './AdminViews.module.css';

export function AdminUsersView() {
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const [uRes, allOrders] = await Promise.all([
      UserController.listAllUsers(),
      OrderModel.findAll().catch(() => [] as Order[]),
    ]);
    if (uRes.success && uRes.data) setUsers(uRes.data);
    setOrders(allOrders);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const orderStatsByUser = useMemo(() => {
    const map = new Map<string, { count: number; totalSpent: number }>();
    for (const order of orders) {
      const current = map.get(order.userId) ?? { count: 0, totalSpent: 0 };
      current.count += 1;
      if (order.status !== 'cancelled') {
        current.totalSpent += order.totalAmount;
      }
      map.set(order.userId, current);
    }
    return map;
  }, [orders]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!term) return true;
      return (
        u.name.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term) ||
        (u.phone ?? '').toLowerCase().includes(term)
      );
    });
  }, [users, search, roleFilter]);

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const res = await UserController.updateUser(editingId, {
      name,
      phone,
      address,
      role,
    });
    if (!res.success) {
      setStatus(res.error ?? 'Gagal memperbarui user.');
      return;
    }
    setStatus('Data user diperbarui.');
    setEditingId(null);
    await refresh();
  };

  return (
    <div>
      <div className={styles.headerBar}>
        <div>
          <h1 className={styles.pageTitle}>Registered Users</h1>
          <p className={styles.pageSubtitle}>
            Tracking seluruh akun terdaftar, role akses, dan riwayat belanjanya
          </p>
        </div>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => void refresh()}
        >
          Refresh Users
        </button>
      </div>

      <section className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Total Users</p>
          <p className={styles.kpiValue}>{users.length}</p>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Customers</p>
          <p className={styles.kpiValue}>
            {users.filter((u) => u.role === 'customer').length}
          </p>
        </div>
        <div className={styles.kpiCard}>
          <p className={styles.kpiLabel}>Admins</p>
          <p className={styles.kpiValue}>
            {users.filter((u) => u.role === 'admin').length}
          </p>
        </div>
      </section>

      {editingId && (
        <form className={styles.panelCard} onSubmit={handleUpdate}>
          <div className={styles.formGrid}>
            <label className={styles.field}>
              <span className={styles.label}>Name</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={styles.input}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Phone</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={styles.input}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Address</span>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={styles.input}
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Role</span>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className={styles.select}
              >
                <option value="customer">customer</option>
                <option value="admin">admin</option>
              </select>
            </label>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button type="submit" className={styles.primaryBtn}>
              Save User
            </button>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={() => setEditingId(null)}
            >
              Cancel
            </button>
          </div>
          {status && <p style={{ fontSize: 12, marginTop: 10 }}>{status}</p>}
        </form>
      )}

      <div className={styles.toolbarRow}>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, email, atau nomor HP..."
          className={styles.input}
          style={{ maxWidth: 340 }}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
          className={styles.select}
          style={{ maxWidth: 180 }}
        >
          <option value="all">Semua Role ({users.length})</option>
          <option value="customer">customer</option>
          <option value="admin">admin</option>
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Orders</th>
              <th>Total Belanja</th>
              <th>Terdaftar</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => {
              const userStats = orderStatsByUser.get(u.id) ?? {
                count: 0,
                totalSpent: 0,
              };
              return (
                <tr key={u.id}>
                  <td>
                    <strong>{u.name}</strong>
                    {u.address && (
                      <div style={{ fontSize: '0.7rem', color: '#755b4d' }}>
                        {u.address}
                      </div>
                    )}
                  </td>
                  <td>{u.email}</td>
                  <td>{u.phone || '-'}</td>
                  <td>
                    <span
                      style={{
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontWeight: 700,
                        background:
                          u.role === 'admin' ? '#4e2a1e' : '#eadac0',
                        color: u.role === 'admin' ? '#fdf6e9' : '#4e2a1e',
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td>{userStats.count} order</td>
                  <td>{formatCurrency(userStats.totalSpent)}</td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td className={styles.actionCell}>
                    <button
                      type="button"
                      className={styles.secondaryBtn}
                      onClick={() => {
                        setEditingId(u.id);
                        setName(u.name);
                        setPhone(u.phone ?? '');
                        setAddress(u.address ?? '');
                        setRole(u.role);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.dangerBtn}
                      onClick={async () => {
                        await UserController.deleteUser(u.id);
                        await refresh();
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan={8}>Belum ada user yang cocok.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
