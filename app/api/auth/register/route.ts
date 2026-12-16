import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { getDb, audit } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { normalizeIndonesianPhone, isValidIndonesianPhone } from '@/lib/utils';

const schema = z.object({
  displayName: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter.').max(100),
  email: z
    .string()
    .trim()
    .email('Format email tidak valid.')
    .optional()
    .or(z.literal('')),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.'),
  whatsapp: z
    .string()
    .trim()
    .min(9)
    .max(16)
    .refine(isValidIndonesianPhone, 'Nomor WhatsApp harus berupa nomor Indonesia yang valid.'),
  groupSlug: z.enum(['sedyo-makmur', 'sedyo-manunggal']),
});

/**
 * POST /api/auth/register
 * Registers a new seller account immediately as active (no admin approval wait).
 * Email is optional for sellers; Indonesian WhatsApp number is the primary required identifier.
 */
export async function POST(req: NextRequest) {
  try {
    const input = schema.parse(await req.json());
    const db = getDb();
    const normalizedWa = normalizeIndonesianPhone(input.whatsapp);
    const cleanedEmail = input.email ? input.email.trim().toLowerCase() : '';

    const group = db.prepare(`SELECT id FROM partner_groups WHERE slug=?`).get(input.groupSlug) as
      | { id: string }
      | undefined;
    if (!group) return NextResponse.json({ error: 'Kelompok tidak ditemukan.' }, { status: 400 });

    const existingWa = db.prepare(`SELECT id FROM users WHERE whatsapp_number=?`).get(normalizedWa);
    if (existingWa) {
      return NextResponse.json({ error: 'Nomor WhatsApp sudah terdaftar.' }, { status: 400 });
    }

    if (cleanedEmail) {
      const existingEmail = db.prepare(`SELECT id FROM users WHERE lower(email)=lower(?)`).get(cleanedEmail);
      if (existingEmail) {
        return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 400 });
      }
    }

    // Support both fresh schemas (nullable email) and existing SQLite DBs where email had NOT NULL
    const cols = db.prepare(`PRAGMA table_info(users)`).all() as Array<{ name: string; notnull: number }>;
    const emailNotNull = cols.some((c) => c.name === 'email' && c.notnull === 1);
    const storedEmail: string | null = cleanedEmail
      ? cleanedEmail
      : emailNotNull
      ? `wa-${normalizedWa.replace(/\D/g, '')}@seller.banyurejo.local`
      : null;

    const id = randomUUID();
    db.prepare(
      `INSERT INTO users (
        id, email, password_hash, display_name, role, account_status,
        partner_group_id, whatsapp_number, whatsapp_verified
      ) VALUES (?, ?, ?, ?, 'seller', 'active', ?, ?, 1)`
    ).run(id, storedEmail, bcrypt.hashSync(input.password, 10), input.displayName, group.id, normalizedWa);

    await createSession({
      id,
      email: storedEmail || normalizedWa,
      displayName: input.displayName,
      role: 'seller',
      accountStatus: 'active',
      partnerGroupId: group.id,
    });

    audit(id, 'seller.registered', 'user', id, {
      groupSlug: input.groupSlug,
      hasEmail: Boolean(cleanedEmail),
    });

    return NextResponse.json(
      {
        ok: true,
        status: 'active',
        message: 'Pendaftaran berhasil! Akun peternak langsung aktif.',
      },
      { status: 201 }
    );
  } catch (e: any) {
    const msg =
      e?.code === 'SQLITE_CONSTRAINT_UNIQUE'
        ? 'Nomor WhatsApp atau email sudah terdaftar.'
        : e?.issues?.[0]?.message || 'Pendaftaran gagal.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
