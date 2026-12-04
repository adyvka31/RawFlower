'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Mail,
  MailOpen,
  MessageSquare,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { InquiryController } from '@/controllers/Inquiry.controller';
import { formatDate } from '@/lib/format';
import type { Inquiry, InquiryStatus } from '@/models';
import styles from './AdminViews.module.css';

function toWhatsappUrl(phone?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return null;
  const normalized = digits.startsWith('0')
    ? `62${digits.slice(1)}`
    : digits.startsWith('62')
    ? digits
    : digits;
  return `https://wa.me/${normalized}`;
}

const STATUS_LABELS: Record<InquiryStatus, string> = {
  unread: 'Belum Dibaca',
  read: 'Sudah Dibaca',
  replied: 'Sudah Dibalas',
};

const STATUS_BADGE_MAP: Record<InquiryStatus, string> = {
  unread: styles.badgeOrange,
  read: styles.badgeGray,
  replied: styles.badgeGreen,
};

export function AdminInquiriesView() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    const res = await InquiryController.listInquiries();
    if (!res.success) {
      setFeedback(
        res.error?.includes('permissions')
          ? 'Akses koleksi inquiries ditolak Firestore Rules. Publish file firestore.rules terbaru di Firebase Console.'
          : res.error || 'Gagal memuat pesan masuk.'
      );
    }
    setInquiries(res.data ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const counts = useMemo(
    () => ({
      unread: inquiries.filter((i) => i.status === 'unread').length,
      read: inquiries.filter((i) => i.status === 'read').length,
      replied: inquiries.filter((i) => i.status === 'replied').length,
    }),
    [inquiries]
  );

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return [
        item.topic,
        item.firstName,
        item.lastName,
        item.email,
        item.phone,
        item.message,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [inquiries, statusFilter, searchTerm]);

  const selectedInquiry = useMemo(
    () => inquiries.find((i) => i.id === selectedId) ?? null,
    [inquiries, selectedId]
  );

  const openInquiry = async (item: Inquiry) => {
    setSelectedId(item.id);
    setReplyDraft(item.adminReply ?? '');
    setAdminNote(item.adminNote ?? '');
    if (item.status === 'unread') {
      const res = await InquiryController.updateInquiryStatus(item.id, 'read');
      if (res.success) {
        setInquiries((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, status: 'read' } : row
          )
        );
      }
    }
  };

  const handleSendReplyToCustomer = async (item: Inquiry) => {
    setUpdatingId(item.id);
    setFeedback('');
    const res = await InquiryController.sendCustomerReply(
      item.id,
      replyDraft,
      adminNote
    );
    if (res.success) {
      const now = new Date().toISOString();
      setInquiries((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? {
                ...row,
                adminReply: replyDraft.trim(),
                repliedAt: now,
                status: 'replied',
                customerReadReply: false,
                adminNote,
              }
            : row
        )
      );
      setFeedback(
        `Balasan untuk ${item.firstName} telah dikirim ke Inbox pelanggan.`
      );
    } else {
      setFeedback(res.error || 'Gagal mengirim balasan.');
    }
    setUpdatingId(null);
  };

  const handleStatusUpdate = async (
    id: string,
    nextStatus: InquiryStatus,
    noteValue?: string
  ) => {
    setUpdatingId(id);
    setFeedback('');
    const res = await InquiryController.updateInquiryStatus(
      id,
      nextStatus,
      noteValue
    );
    if (res.success) {
      setInquiries((prev) =>
        prev.map((row) =>
          row.id === id
            ? {
                ...row,
                status: nextStatus,
                ...(noteValue !== undefined ? { adminNote: noteValue } : {}),
              }
            : row
        )
      );
      setFeedback(`Status pesan diperbarui ke "${STATUS_LABELS[nextStatus]}".`);
    } else {
      setFeedback(res.error || 'Gagal memperbarui pesan.');
    }
    setUpdatingId(null);
  };

  const handleDelete = async (item: Inquiry) => {
    if (
      !window.confirm(
        `Hapus pesan dari ${item.firstName} ${item.lastName} (${item.email})?`
      )
    ) {
      return;
    }
    const res = await InquiryController.deleteInquiry(item.id);
    if (res.success) {
      setInquiries((prev) => prev.filter((row) => row.id !== item.id));
      if (selectedId === item.id) setSelectedId(null);
      setFeedback('Pesan masuk telah dihapus.');
    } else {
      setFeedback(res.error || 'Gagal menghapus pesan.');
    }
  };

  return (
    <div className={styles.pageStack}>
      {/* KPI Overview */}
      <section className={styles.statsGrid4}>
        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconBlue}`}>
            <MessageSquare size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Total Pesan Masuk</span>
            <strong className={styles.statValue}>{inquiries.length}</strong>
            <span className={styles.statTrendMuted}>Dari form Get In Touch</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div
            className={`${styles.statIconCircle} ${
              counts.unread > 0 ? styles.iconRed : styles.iconOrange
            }`}
          >
            <Mail size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Belum Dibaca</span>
            <strong className={styles.statValue}>{counts.unread}</strong>
            <span className={styles.statTrendMuted}>Perlu respon florist</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconPurple}`}>
            <MailOpen size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Sudah Dibaca</span>
            <strong className={styles.statValue}>{counts.read}</strong>
            <span className={styles.statTrendMuted}>Sedang ditinjau</span>
          </div>
        </article>

        <article className={styles.statCard}>
          <div className={`${styles.statIconCircle} ${styles.iconGreen}`}>
            <CheckCircle2 size={21} />
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statTitle}>Sudah Dibalas</span>
            <strong className={styles.statValue}>{counts.replied}</strong>
            <span className={styles.statTrendUp}>Selesai ditindaklanjuti</span>
          </div>
        </article>
      </section>

      {/* Pill Tabs */}
      <div className={styles.tabsContainer}>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            statusFilter === 'all' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setStatusFilter('all')}
        >
          Semua ({inquiries.length})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            statusFilter === 'unread' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setStatusFilter('unread')}
        >
          Belum Dibaca ({counts.unread})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            statusFilter === 'read' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setStatusFilter('read')}
        >
          Sudah Dibaca ({counts.read})
        </button>
        <button
          type="button"
          className={`${styles.tabBtn} ${
            statusFilter === 'replied' ? styles.tabBtnActive : ''
          }`}
          onClick={() => setStatusFilter('replied')}
        >
          Sudah Dibalas ({counts.replied})
        </button>
      </div>

      {/* Expandable Inquiry Detail Panel */}
      {selectedInquiry && (
        <section className={styles.formPanel}>
          <div className={styles.formPanelHeader}>
            <div>
              <h2 className={styles.formPanelTitle}>
                Pesan dari {selectedInquiry.firstName} {selectedInquiry.lastName}
              </h2>
            </div>
            <div className={styles.tableHeaderActions}>
              <span
                className={`${styles.tableBadge} ${
                  STATUS_BADGE_MAP[selectedInquiry.status]
                }`}
              >
                {STATUS_LABELS[selectedInquiry.status]}
              </span>
              <button
                type="button"
                className={styles.actionIconBtn}
                onClick={() => setSelectedId(null)}
                aria-label="Tutup detail pesan"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <span className={styles.label}>Kontak Email &amp; Telepon</span>
              <p className={styles.itemPrimary}>{selectedInquiry.email}</p>
              <p className={styles.itemSecondary}>{selectedInquiry.phone || '-'}</p>
            </div>

            <div className={styles.field}>
              <span className={styles.label}>Tindakan Cepat</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a
                  href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                    `Re: RawFlower Inquiry - ${selectedInquiry.topic}`
                  )}`}
                  className={styles.btnOutline}
                >
                  Balas via Email
                </a>
                {toWhatsappUrl(selectedInquiry.phone) && (
                  <a
                    href={toWhatsappUrl(selectedInquiry.phone) ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.btnOutline}
                  >
                    Balas via WhatsApp
                  </a>
                )}
                <select
                  className={styles.selectInput}
                  value={selectedInquiry.status}
                  disabled={updatingId === selectedInquiry.id}
                  onChange={(e) =>
                    handleStatusUpdate(
                      selectedInquiry.id,
                      e.target.value as InquiryStatus,
                      adminNote
                    )
                  }
                >
                  <option value="unread">Belum Dibaca</option>
                  <option value="read">Sudah Dibaca</option>
                  <option value="replied">Sudah Dibalas</option>
                </select>
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <span className={styles.label}>Isi Pesan Pelanggan</span>
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 10,
                  border: '1px solid #eae3d8',
                  backgroundColor: '#faf6f3',
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  color: '#333333',
                }}
              >
                {selectedInquiry.message}
              </div>
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>
                Balasan untuk Pelanggan (Tampil di Inbox Navbar Pelanggan)
              </label>
              <textarea
                className={styles.textarea}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Tulis balasan resmi dari RawFlower Atelier yang akan dibaca pelanggan di ikon Inbox navbar..."
              />
              {selectedInquiry.repliedAt && (
                <span className={styles.itemSecondary}>
                  Terakhir dibalas pada {formatDate(selectedInquiry.repliedAt)} •{' '}
                  {selectedInquiry.customerReadReply
                    ? 'Sudah dibaca pelanggan'
                    : 'Belum dibuka pelanggan'}
                </span>
              )}
            </div>

            <div className={`${styles.field} ${styles.fieldFull}`}>
              <label className={styles.label}>Catatan Internal Admin (Opsional)</label>
              <textarea
                className={styles.textarea}
                style={{ minHeight: 74 }}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Catatan internal tim florist (tidak dilihat pelanggan)..."
              />
            </div>
          </div>

          <div className={styles.formFooterRow}>
            <button
              type="button"
              className={styles.btnSolid}
              disabled={updatingId === selectedInquiry.id}
              onClick={() => void handleSendReplyToCustomer(selectedInquiry)}
            >
              <Send size={15} />
              <span>Kirim Balasan ke Inbox Pelanggan</span>
            </button>
            <button
              type="button"
              className={styles.btnOutline}
              disabled={updatingId === selectedInquiry.id}
              onClick={() =>
                handleStatusUpdate(selectedInquiry.id, selectedInquiry.status, adminNote)
              }
            >
              Simpan Catatan Internal
            </button>
          </div>
        </section>
      )}

      {/* Khayae Table Card */}
      <section className={styles.tableSectionCard}>
        <div className={styles.tableCardTop}>
          <div>
            <h2 className={styles.tableCardTitle}>Kotak Masuk Get In Touch</h2>
          </div>
        </div>
        {feedback && (
          <div style={{ padding: '0 24px' }}>
            <p className={styles.statusMessage}>{feedback}</p>
          </div>
        )}

        <div className={styles.tableFiltersBar}>
          <div className={styles.filterGroupLeft}>
            <div className={styles.searchInputWrap}>
              <Search size={16} color="#9e9087" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Cari pengirim, email, topik, atau isi pesan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            {(searchTerm || statusFilter !== 'all') && (
              <button
                type="button"
                className={styles.btnOutline}
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                }}
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className={styles.statusMessage}>Memuat pesan masuk...</p>
        ) : filteredList.length === 0 ? (
          <p className={styles.statusMessage}>
            Belum ada pesan masuk dari form Get In Touch.
          </p>
        ) : (
          <div className={styles.tableResponsive}>
            <table className={styles.khayaeTable}>
              <thead>
                <tr>
                  <th>Pengirim</th>
                  <th>Topik &amp; Ringkasan</th>
                  <th>Tanggal</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <p className={styles.itemPrimary}>
                        {item.firstName} {item.lastName}
                      </p>
                      <p className={styles.itemSecondary}>
                        {item.email} • {item.phone || '-'}
                      </p>
                    </td>
                    <td className={styles.tdTruncate} title={item.message}>
                      <p className={styles.itemPrimary}>{item.topic}</p>
                      <p className={styles.itemSecondary}>{item.message}</p>
                    </td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <span
                        className={`${styles.tableBadge} ${
                          STATUS_BADGE_MAP[item.status]
                        }`}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td className={styles.tdActions}>
                      <button
                        type="button"
                        className={styles.actionIconBtn}
                        title="Baca & tindak lanjuti"
                        onClick={() => void openInquiry(item)}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className={`${styles.actionIconBtn} ${styles.actionIconDanger}`}
                        title="Hapus pesan"
                        onClick={() => void handleDelete(item)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
