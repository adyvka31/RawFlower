'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { UserController } from '@/controllers/User.controller';
import type { User, UserRole } from '@/models';
import styles from './AdminViews.module.css';

export function AdminUsersView() {
  const [users, setUsers] = useState<User[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [status, setStatus] = useState('');

  const refresh = async () => {
    const res = await UserController.listAllUsers();
    if (res.success && res.data) setUsers(res.data);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const res = await UserController.updateUser(editingId, { name, phone, role });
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
          <h1 className={styles.pageTitle}>Manage Users</h1>
          <p className={styles.pageSubtitle}>View All User, Edit, and Delete</p>
        </div>
      </div>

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

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone || '-'}</td>
                <td>{u.role}</td>
                <td className={styles.actionCell}>
                  <button
                    type="button"
                    className={styles.secondaryBtn}
                    onClick={() => {
                      setEditingId(u.id);
                      setName(u.name);
                      setPhone(u.phone ?? '');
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
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5}>Belum ada user terdaftar.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
