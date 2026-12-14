'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  Field,
  Input,
  Modal,
  ModalHeader,
  Textarea,
} from '@/components/ui';
import { showToast } from '@/lib/toast-store';
import { formatDateTime, formatMoney, intlLocale } from '@/lib/utils';

interface RefundRequestItem {
  id: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountName: string;
  reason?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  adminNote?: string;
  createdAt: string;
  handledAt?: string | null;
}

interface RefundRequestPanelProps {
  balance: number;
  locale: string;
}

const STATUS_BADGE: Record<
  RefundRequestItem['status'],
  { mn: string; en: string; tone: 'warning' | 'success' | 'danger' }
> = {
  PENDING: { mn: 'Хүлээгдэж байна', en: 'Pending', tone: 'warning' },
  APPROVED: { mn: 'Зөвшөөрсөн', en: 'Approved', tone: 'success' },
  REJECTED: { mn: 'Татгалзсан', en: 'Rejected', tone: 'danger' },
};

const MIN_REFUND_REQUEST = 2040; // 2,040₮ - (1,000₮ + 2%) = 1,000₮ net minimum

function calculateRefundFee(requestedAmount: number): number {
  return Math.floor(1000 + requestedAmount * 0.02);
}

export function RefundRequestPanel({ balance, locale }: RefundRequestPanelProps) {
  const en = locale === 'en';
  const intl = intlLocale(locale);
  const maxAmount = Math.floor(balance);
  const canRequestRefund = maxAmount >= MIN_REFUND_REQUEST;
  const [open, setOpen] = useState(false);
  const [requests, setRequests] = useState<RefundRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [reason, setReason] = useState('');

  const loadRequests = useCallback(async () => {
    try {
      const res = await fetch('/app-api/refund-requests', { cache: 'no-store' });
      if (!res.ok) return;
      const body = (await res.json()) as { requests?: RefundRequestItem[] };
      setRequests(body.requests ?? []);
    } catch {
      // Ignore transient network errors when loading history
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const numericAmount = Number(amount);
  const hasAmount = amount.trim().length > 0 && Number.isFinite(numericAmount);
  const isAmountInRange =
    hasAmount &&
    Number.isInteger(numericAmount) &&
    numericAmount >= MIN_REFUND_REQUEST &&
    numericAmount <= maxAmount;
  const feeAmount = hasAmount && numericAmount > 0 ? calculateRefundFee(numericAmount) : 0;
  const netTransferAmount = hasAmount ? Math.max(0, numericAmount - feeAmount) : 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || !isAmountInRange) return;
    setSubmitting(true);
    try {
      const res = await fetch('/app-api/refund-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          bankName,
          accountNumber,
          accountName,
          reason: reason.trim() || undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        request?: RefundRequestItem;
      };
      if (!res.ok) {
        showToast({
          kind: 'error',
          title: en ? 'Error' : 'Алдаа',
          body: body.error ?? (en ? 'Failed to submit refund request' : 'Хүсэлт илгээхэд алдаа гарлаа'),
        });
        return;
      }
      showToast({
        kind: 'info',
        title: en ? 'Refund request sent' : 'Буцаалтын хүсэлт',
        body: en
          ? 'Your refund request has been submitted.'
          : 'Таны буцаалтын хүсэлт амжилттай илгээгдлээ.',
      });
      setOpen(false);
      setAmount('');
      setReason('');
      await loadRequests();
    } catch {
      showToast({
        kind: 'error',
        title: en ? 'Network error' : 'Сүлжээний алдаа',
        body: en ? 'Please try again.' : 'Дахин оролдоно уу.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{en ? 'Refund request' : 'Үлдэгдэл буцаах хүсэлт'}</CardTitle>
            <p className="mt-1 text-xs text-muted">
              {en
                ? 'Request a refund of your unused wallet balance to your bank account (processed within 7 business days).'
                : 'Ашиглагдаагүй хэтэвчний үлдэгдлээ дансандаа буцаан авах хүсэлт илгээнэ үү (ажлын 7 хоногт шийдвэрлэнэ).'}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!canRequestRefund}
            onClick={() => {
              if (!amount && canRequestRefund) setAmount(String(maxAmount));
              setOpen(true);
            }}
          >
            {en ? 'Request refund' : 'Буцаалт хүсэх'}
          </Button>
        </CardHeader>

        {!loading && requests.length > 0 ? (
          <CardBody className="divide-y divide-border pt-0">
            {requests.map((r) => {
              const badge = STATUS_BADGE[r.status];
              return (
                <div
                  key={r.id}
                  className="flex flex-col gap-1.5 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold tabular-nums text-foreground">
                        {formatMoney(r.amount, intl)}
                      </span>
                      <Badge tone={badge.tone}>{en ? badge.en : badge.mn}</Badge>
                    </div>
                    <p className="text-xs text-muted">
                      {r.bankName} · {r.accountNumber} · {r.accountName}
                    </p>
                    {r.adminNote ? (
                      <p className="text-xs text-muted">
                        {en ? 'Note:' : 'Тайлбар:'} {r.adminNote}
                      </p>
                    ) : null}
                  </div>
                  <span className="shrink-0 text-xs text-muted">
                    {formatDateTime(r.createdAt, intl)}
                  </span>
                </div>
              );
            })}
          </CardBody>
        ) : null}
      </Card>

      {open ? (
        <Modal onClose={() => setOpen(false)}>
          <ModalHeader
            title={en ? 'Submit refund request' : 'Буцаалтын хүсэлт илгээх'}
            onClose={() => setOpen(false)}
          />
        <form onSubmit={handleSubmit} className="space-y-4 p-5 pt-2 sm:p-6 sm:pt-2">
          <p className="text-xs text-muted">
            {en
              ? `Available balance: ${formatMoney(balance, intl)}. Allowed range: ${formatMoney(MIN_REFUND_REQUEST, intl)} – ${formatMoney(maxAmount, intl)} (fee: 1,000₮ + 2%).`
              : `Боломжит үлдэгдэл: ${formatMoney(balance, intl)}. Зөвшөөрөгдөх хязгаар: ${formatMoney(MIN_REFUND_REQUEST, intl)} – ${formatMoney(maxAmount, intl)} (шимтгэл: 1,000₮ + 2%).`}
          </p>

          <Field
            label={en ? 'Amount (₮)' : 'Буцаах дүн (₮)'}
            htmlFor="refund-amount"
            required
          >
            <Input
              id="refund-amount"
              type="text"
              inputMode="numeric"
              required
              value={amount}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '');
                if (!digits) {
                  setAmount('');
                  return;
                }
                const val = Number(digits);
                if (val > maxAmount) {
                  setAmount(String(maxAmount));
                } else {
                  setAmount(String(val));
                }
              }}
              onBlur={() => {
                if (!amount) return;
                const val = Number(amount);
                if (val < MIN_REFUND_REQUEST && canRequestRefund) {
                  setAmount(String(MIN_REFUND_REQUEST));
                }
              }}
              placeholder={String(MIN_REFUND_REQUEST)}
            />
            {hasAmount ? (
              isAmountInRange ? (
                <p className="mt-1.5 text-xs text-muted">
                  {en
                    ? `Estimated fee: ${formatMoney(feeAmount, intl)} · Net transfer: `
                    : `Нэрлэсэн шимтгэл: ${formatMoney(feeAmount, intl)} · Шилжүүлэх дүн: `}
                  <span className="font-semibold text-foreground">
                    {formatMoney(netTransferAmount, intl)}
                  </span>
                </p>
              ) : (
                <p className="mt-1.5 text-xs font-medium text-danger">
                  {en
                    ? `Enter an amount between ${formatMoney(MIN_REFUND_REQUEST, intl)} and ${formatMoney(maxAmount, intl)} (net after 1,000₮ + 2% fee must be at least 1,000₮).`
                    : `Хамгийн багадаа ${formatMoney(MIN_REFUND_REQUEST, intl)}, хамгийн ихдээ ${formatMoney(maxAmount, intl)} оруулна уу (шимтгэлийн дараах цэвэр дүн ≥ 1,000₮).`}
                </p>
              )
            ) : null}
          </Field>

          <Field label={en ? 'Bank name' : 'Банкны нэр'} htmlFor="refund-bank" required>
            <Input
              id="refund-bank"
              type="text"
              required
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder={en ? 'e.g. Khan Bank' : 'Жишээ: Хаан банк'}
            />
          </Field>

          <Field
            label={en ? 'Account number' : 'Дансны дугаар'}
            htmlFor="refund-account-no"
            required
          >
            <Input
              id="refund-account-no"
              type="text"
              required
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="5000000000"
            />
          </Field>

          <Field
            label={en ? 'Account holder name' : 'Данс эзэмшигчийн нэр'}
            htmlFor="refund-account-name"
            required
          >
            <Input
              id="refund-account-name"
              type="text"
              required
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              placeholder={en ? 'Full name' : 'Овог Нэр'}
            />
          </Field>

          <Field label={en ? 'Reason (optional)' : 'Шалтгаан (заавал биш)'} htmlFor="refund-reason">
            <Textarea
              id="refund-reason"
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={en ? 'Optional note...' : 'Нэмэлт тайлбар...'}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              {en ? 'Cancel' : 'Болих'}
            </Button>
            <Button type="submit" disabled={submitting || !isAmountInRange}>
              {submitting
                ? en
                  ? 'Sending...'
                  : 'Илгээж байна...'
                : en
                  ? 'Submit request'
                  : 'Хүсэлт илгээх'}
            </Button>
          </div>
        </form>
        </Modal>
      ) : null}
    </>
  );
}
