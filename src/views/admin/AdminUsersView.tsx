'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Edit3,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { UserController } from '@/controllers/User.controller';
import { formatCurrency, formatDate } from '@/lib/format';
import { OrderModel, type Order, type User, type UserRole } from '@/models';
import styles from './AdminViews.module.css';

function getInitials(name?: string): string {
  const cleaned = (name || 'U').trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function AdminUsersView() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('customer');
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadData = async () => {
    setIsLoading(true);
    const [usersRes, ordersData] = await Promise.all([
      UserController.listAllUsers(),
      OrderModel.findAll().catch(() => [] as Order[]),
    ]);
    const sortedUsers = [...(usersRes.data ?? [])].sort((a, b) =>
      (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
    );
    setUsers(sortedUsers);
    setOrders(ordersData);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const orderStatsByUser = useMemo(() => {
    const map = new Map<string, { count: number; totalSpent: number }>();
    orders.forEach((order) => {
      const current = map.get(order.userId) ?? { count: 0, totalSpent: 0 };
      current.count += 1;
      if (order.status !== 'cancelled') {
        current.totalSpent += order.totalAmount;
      }
      map.set(order.userId, current);
    });
    return map;
  }, [orders]);

  const roleCounts = useMemo(() => {
    const admins = users.filter((item) => item.role === 'admin').length;
    const customers = users.length - admins;
    const buyers = users.filter(
      (item) => (orderStatsByUser.get(item.id)?.count ?? 0) > 0
    ).length;
    return { admins, customers, buyers };
  }, [users, orderStatsByUser]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((member) => {
      if (roleFilter !== 'all' && member.role !== roleFilter) {
        return false;
      }
      if (!q) return true;
      return [member.name, member.email, member.phone, member.address, member.role]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [users, roleFilter, searchTerm]);

  const startEdit = (member: User) => {
    setEditingUser(member);
    setEditName(member.name);
    setEditPhone(member.phone ?? '');
    setEditAddress(member.address ?? '');
    setEditRole(member.role);
    setFeedback(null);
  };

  const cancelEdit = () => {
    setEditingUser(null);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingUser) return;
    setIsSaving(true);
    setFeedback(null);

    const res = await UserController.updateUser(editingUser.id, {
      name: editName.trim(),
      phone: editPhone.trim() || undefined,
      address: editAddress.trim() || undefined,
      role: editRole,
    });

    if (res.success) {
      setFeedback(`Profil user ${editName.trim()} berhasil diperbarui.`);
      setEditingUser(null);
      await loadData();
    } else {
      setFeedback(res.error || 'Gagal memperbarui data user.');
    }
    setIsSaving(false);
  };

  const handleDelete = async (member: User) => {
    if (member.id === currentUser?.uid) {
      setFeedback('Tidak dapat menghapus akun admin yang sedang digunakan.');
      return;
    }
    if (!window.confirm(`Hapus profil user "${member.name}" (${member.email})?`)) {
      return;
    }
    const res = await UserController.deleteUser(member.id);
    if (res.success) {
      setUsers((prev) => prev.filter((item) => item.id !== member.id));
      setFeedback(`User ${member.name} berhasil dihapus.`);
    } else {
      setFeedback(res.error || 'Gagal menghapus user.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* KPI Cards */}
      <section className={styles.statsGrid4}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <Users size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Registered</span>
            <strong className={styles.statValue}>{users.length}</strong>
            <span className={styles.statTrendMuted}>Seluruh akun tersinkron</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <UserCheck size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Customers</span>
            <strong className={styles.statValue}>{roleCounts.customers}</strong>
            <span className={styles.statTrendMuted}>Akun pembeli aktif</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconOrange}`}>
            <ShieldCheck size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Administrators</span>
            <strong className={styles.statValue}>{roleCounts.admins}</strong>
            <span className={styles.statTrendMuted}>Akses penuh panel</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconGreen}`}>
            <ShoppingBag size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Pernah Transaksi</span>
            <strong className={styles.statValue}>{roleCounts.buyers}</strong>
            <span className={styles.statTrendUp}>User dengan riwayat order</span>
          </div>
        </article>
      </section>

      {/* Role Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            roleFilter === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setRoleFilter('all')}
        >
          Semua User ({users.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            roleFilter === 'customer' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setRoleFilter('customer')}
        >
          Customers ({roleCounts.customers})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            roleFilter === 'admin' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setRoleFilter('admin')}
        >
          Administrators ({roleCounts.admins})
        </button>
      </div>

      {/* Collapsible Edit Form */}
      {editingUser && (
        <form onSubmit={handleSave} className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                Edit Profil User: {editingUser.email}
              </h2>
              <p className={styles.tableCardSub}>
                Ubah informasi kontak atau hak akses role pengguna.
              </p>
            </div>
            <button
              type="button"
              className={styles.actionIconBtn}
              onClick={cancelEdit}
              aria-label="Tutup form"
            >
              <X size={16} />
            </button>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label className={styles.label}>Nama Lengkap</label>
              <input
                className={styles.input}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Role Akses</label>
              <select
                className={styles.input}
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as UserRole)}
              >
                <option value="customer">customer</option>
                <option value="admin">admin</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Nomor Telepon / WhatsApp</label>
              <input
                className={styles.input}
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="08..."
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Alamat</label>
              <input
                className={styles.input}
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                placeholder="Alamat pengiriman..."
              />
            </div>
          </div>

          <div className={styles.formFooterRow}>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={cancelEdit}
            >
              Batal
            </button>
            <button type="submit" className={styles.btnSolid} disabled={isSaving}>
              {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Daftar User Terdaftar</h2>
            <p className={styles.tableCardSub}>
              Menampilkan {filteredUsers.length} dari {users.length} akun
              {feedback ? ` • ${feedback}` : ''}
            </p>
          </div>
          <div className={styles.tableHeaderActions}>
            <button
              type="button"
              className={styles.btnOutline}
              onClick={loadData}
              disabled={isLoading}
            >
              <RefreshCw size={15} />
              {isLoading ? 'Memuat...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div className={styles.tableFiltersBar}>
          <div className={styles.filterGroupLeft}>
            <div className={styles.searchInputWrap}>
              <Search size={16} color="#9e9087" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari nama, email, no. HP, atau alamat..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {(searchTerm || roleFilter !== 'all') && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                }}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat daftar user...</p>
        ) : filteredUsers.length === 0 ? (
          <p className={styles.statusMessage}>
            Tidak ada user yang sesuai dengan pencarian.
          </p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Kontak</th>
                  <th>Role</th>
                  <th>Riwayat Order</th>
                  <th>Terdaftar</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((member) => {
                  const stats = orderStatsByUser.get(member.id) ?? {
                    count: 0,
                    totalSpent: 0,
                  };
                  return (
                    <tr key={member.id}>
                      <td>
                        <div className={styles.tdItemCell}>
                          <div className={styles.listAvatarCircle}>
                            {getInitials(member.name)}
                          </div>
                          <div>
                            <p className={styles.itemPrimary}>{member.name}</p>
                            <p className={styles.itemSecondary}>
                              {member.address || 'Alamat belum dilengkapi'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td>
                        <p className={styles.itemPrimary}>{member.email}</p>
                        <p className={styles.itemSecondary}>{member.phone || '-'}</p>
                      </td>

                      <td>
                        <span
                          className={`${styles.tableBadge} ${
                            member.role === 'admin'
                              ? styles.badgeBrown
                              : styles.badgeGreen
                          }`}
                        >
                          {member.role}
                        </span>
                      </td>

                      <td>
                        <p className={styles.itemPrimary}>{stats.count} order</p>
                        <p className={styles.itemSecondary}>
                          {formatCurrency(stats.totalSpent)}
                        </p>
                      </td>

                      <td>{formatDate(member.createdAt)}</td>

                      <td className={styles.tdActions}>
                        <button
                          type="button"
                          className={styles.actionIconBtn}
                          title="Edit user"
                          onClick={() => startEdit(member)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                          title="Hapus user"
                          onClick={() => handleDelete(member)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
