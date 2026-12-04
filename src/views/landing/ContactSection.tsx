'use client';

import Image from 'next/image';
import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { ASSETS } from '@/config/assets';
import { useAuth } from '@/context/AuthContext';
import { InquiryController } from '@/controllers/Inquiry.controller';
import { isNonEmpty, isValidEmail } from '@/lib/validators';
import { PaperPlane3DIcon } from '@/views/components/PaperPlane3DIcon';
import { ScrollReveal } from '@/views/components/ScrollReveal';
import styles from './ContactSection.module.css';

const TOPICS = [
  'Custom Bouquet',
  'Wedding & Events',
  'Corporate Gifting',
  'Same-Day Order',
] as const;

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  message: '',
};

export function ContactSection() {
  const { user, profile } = useAuth();
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!user && !profile) return;
    const fullName = (profile?.name || user?.displayName || '').trim();
    const parts = fullName ? fullName.split(/\s+/) : [];
    const defaultFirst = parts[0] || '';
    const defaultLast = parts.slice(1).join(' ') || (parts[0] ? '' : '');

    setForm((prev) => ({
      ...prev,
      firstName: prev.firstName || defaultFirst,
      lastName: prev.lastName || defaultLast,
      email: prev.email || profile?.email || user?.email || '',
      phone: prev.phone || profile?.phone || '',
    }));
  }, [user, profile]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isNonEmpty(form.firstName) || !isNonEmpty(form.lastName)) {
      setError('Mohon lengkapi nama depan dan nama belakang.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!isNonEmpty(form.message)) {
      setError('Tuliskan pesan atau kebutuhan buket Anda.');
      return;
    }

    setSending(true);
    try {
      const { isFirebaseConfigured } = await import('@/config/firebase');
      if (isFirebaseConfigured) {
        const res = await InquiryController.submitInquiry({
          topic,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          message: form.message,
          ...(user?.uid ? { userId: user.uid } : {}),
        });
        if (!res.success) {
          setError(res.error || 'Terjadi kendala saat mengirim pesan. Silakan coba lagi.');
          setSending(false);
          return;
        }
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('rawflower:inquiries-updated'));
        }
      }
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch {
      setError('Terjadi kendala saat mengirim pesan. Silakan coba lagi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className={styles.section}>
      <div className={`container ${styles.grid}`}>
        {/* Left Atelier Photo & Paper Concierge Card */}
        <ScrollReveal staggerIndex={0} className={styles.revealFull}>
          <div className={styles.mediaCol}>
            <Image
              src={ASSETS.landing.contactAtelier.image}
              alt={ASSETS.landing.contactAtelier.alt}
              className={styles.photo}
              sizes="(max-width: 960px) 100vw, 42vw"
              placeholder="blur"
            />
            <div className={styles.mediaOverlay}>
              <article className={styles.atelierCard}>
                <Image
                  src={ASSETS.landing.testimonialCards[2].image}
                  alt=""
                  aria-hidden="true"
                  sizes="(max-width: 960px) 90vw, 440px"
                  className={styles.atelierPaperBg}
                />
                <div className={styles.atelierCardBody}>
                  <p className={styles.atelierTitle}>RawFlower Atelier</p>
                  <div className={styles.atelierMetaList}>
                    <span className={styles.atelierMetaItem}>
                      <MapPin size={14} className={styles.atelierIcon} />
                      <span>Jl. Kemang Raya No. 12, Jakarta Selatan</span>
                    </span>
                    <span className={styles.atelierMetaItem}>
                      <Clock size={14} className={styles.atelierIcon} />
                      <span>Buka Setiap Hari · 09:00 – 20:00 WIB</span>
                    </span>
                    <span className={styles.atelierMetaItem}>
                      <Mail size={14} className={styles.atelierIcon} />
                      <span>rawflower.id@gmail.com</span>
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </ScrollReveal>

        {/* Right Luxury Form Panel with 3D Paper Plane Icon */}
        <ScrollReveal staggerIndex={1} className={styles.revealFull}>
          <div className={styles.formCol}>
            <span className={styles.formPlaneWrap} aria-hidden="true">
              <PaperPlane3DIcon className={styles.formPlaneSvg} />
            </span>
            <p className={styles.eyebrow}>Floral Concierge</p>
          <h2 className={styles.title}>
            Get in <span className={styles.titleItalicBold}>touch</span>
          </h2>
          <p className={styles.subtitle}>
            Konsultasikan buket spesial, dekorasi acara, atau pesanan perusahaan
            bersama florist profesional kami.
          </p>

          {submitted ? (
            <div className={styles.successCard}>
              <span className={styles.successIcon}>
                <Check size={20} strokeWidth={2.5} />
              </span>
              <h3 className={styles.successTitle}>Pesan Anda Telah Diterima</h3>
              <p className={styles.successCopy}>
                Terima kasih telah menghubungi RawFlower untuk topik{' '}
                <strong>{topic}</strong>. Tim florist kami akan merespons ke email
                atau WhatsApp Anda dalam waktu maksimal 1×24 jam.
              </p>
              <button
                type="button"
                className={styles.resetBtn}
                onClick={() => setSubmitted(false)}
              >
                Kirim Pesan Lain
              </button>
            </div>
          ) : (
            <>
              <div className={styles.topicRow} role="group" aria-label="Inquiry topic">
                {TOPICS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    className={`${styles.topicChip} ${
                      topic === item ? styles.topicChipActive : ''
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.rowTwo}>
                  <label className={styles.field}>
                    <span className={styles.label}>First Name</span>
                    <div className={styles.inputWrap}>
                      <User size={15} className={styles.inputIcon} />
                      <input
                        type="text"
                        required
                        placeholder="Shika"
                        value={form.firstName}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, firstName: e.target.value }))
                        }
                        className={styles.input}
                      />
                    </div>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.label}>Last Name</span>
                    <div className={styles.inputWrap}>
                      <User size={15} className={styles.inputIcon} />
                      <input
                        type="text"
                        required
                        placeholder="Dhia Eryna"
                        value={form.lastName}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, lastName: e.target.value }))
                        }
                        className={styles.input}
                      />
                    </div>
                  </label>
                </div>

                <div className={styles.rowTwo}>
                  <label className={styles.field}>
                    <span className={styles.label}>Email</span>
                    <div className={styles.inputWrap}>
                      <Mail size={15} className={styles.inputIcon} />
                      <input
                        type="email"
                        required
                        placeholder="shika@email.com"
                        value={form.email}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, email: e.target.value }))
                        }
                        className={styles.input}
                      />
                    </div>
                  </label>

                  <label className={styles.field}>
                    <span className={styles.label}>Phone Number</span>
                    <div className={styles.inputWrap}>
                      <Phone size={15} className={styles.inputIcon} />
                      <input
                        type="tel"
                        required
                        placeholder="+62 812-3456-7890"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        className={styles.input}
                      />
                    </div>
                  </label>
                </div>

                <label className={styles.field}>
                  <span className={styles.label}>Message</span>
                  <textarea
                    required
                    maxLength={600}
                    placeholder="Ceritakan nuansa warna bunga, jenis acara, atau tanggal pengiriman yang Anda inginkan..."
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                    className={styles.textarea}
                  />
                </label>

                {error && <p className={styles.errorBox}>{error}</p>}

                <div className={styles.formFooter}>
                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={sending}
                  >
                    <span>{sending ? 'Sending...' : 'Send Message'}</span>
                    <ArrowRight size={15} />
                  </button>
                  <span className={styles.charHint}>
                    {form.message.length}/600 karakter
                  </span>
                </div>
              </form>
            </>
          )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
