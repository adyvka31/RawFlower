'use client';

import Image from 'next/image';
import { useState, type FormEvent } from 'react';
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
import { isNonEmpty, isValidEmail } from '@/lib/validators';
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
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
      const { isFirebaseConfigured, getFirebaseDb } = await import(
        '@/config/firebase'
      );
      if (isFirebaseConfigured) {
        const { addDoc, collection } = await import('firebase/firestore');
        const db = getFirebaseDb();
        await addDoc(collection(db, 'inquiries'), {
          topic,
          ...form,
          createdAt: new Date().toISOString(),
        });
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
        {/* Left Atelier Photo & Glass Concierge Info */}
        <div className={styles.mediaCol}>
          <Image
            src={ASSETS.landing.contactAtelier.image}
            alt={ASSETS.landing.contactAtelier.alt}
            className={styles.photo}
            sizes="(max-width: 960px) 100vw, 42vw"
            placeholder="blur"
          />
          <div className={styles.mediaOverlay}>
            <div className={styles.atelierCard}>
              <p className={styles.atelierTitle}>Raw Flower Atelier</p>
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
                  <span>hello@rawflower.id</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Luxury Form Panel */}
        <div className={styles.formCol}>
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
                Terima kasih telah menghubungi Raw Flower untuk topik{' '}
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
      </div>
    </section>
  );
}
