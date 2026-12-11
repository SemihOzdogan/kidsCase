import { generatePDF } from 'react-native-html-to-pdf';
import Share from 'react-native-share';
import { brand } from '@/brands';
import i18n, { getAppLanguage } from '@/shared/i18n';
import { formatMoneyAmount } from '@/shared/i18n/format';
import type { NormalizedTransaction } from '@/shared/services/types';

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function receiptFileName(transactionId: string) {
  const safeId = transactionId.replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${brand.receiptFilePrefix}-${safeId}`;
}

export function buildReceiptHtml(item: NormalizedTransaction) {
  const colors = brand.theme.light;
  const headline = escapeHtml(item.headline ?? item.title);
  const subheadline = escapeHtml(item.subheadline ?? item.category);
  const totalText = escapeHtml(
    item.formattedTotal ?? formatMoneyAmount(item.totalInKurus / 100),
  );
  const rowsHtml = item.detailRows
    .map(
      row => `
      <tr>
        <td class="label">${escapeHtml(row.label)}</td>
        <td class="colon">:</td>
        <td class="value">${escapeHtml(row.value)}</td>
      </tr>`,
    )
    .join('');
  const referenceText = escapeHtml(
    i18n.t('receipt.reference', { id: item.id }),
  );
  const brandLabel = escapeHtml(brand.displayName.toLowerCase());

  return `<!DOCTYPE html>
<html lang="${getAppLanguage()}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px 20px 28px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      color: ${colors.textPrimary};
      background: ${colors.white};
    }
    .sheet {
      border: 1px solid ${colors.border};
      border-radius: 16px;
      padding: 22px 18px 18px;
    }
    .brand {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 2px solid ${colors.green};
    }
    .brand-name {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.4px;
      color: ${colors.darkGreen};
    }
    .brand-fast {
      font-size: 11px;
      font-weight: 700;
      color: #7A8190;
      text-align: right;
      line-height: 1.35;
    }
    .title {
      font-size: 13px;
      font-weight: 600;
      color: #8C92A0;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin: 0 0 8px;
    }
    .headline {
      font-size: 20px;
      font-weight: 800;
      margin: 0 0 4px;
    }
    .subheadline {
      font-size: 14px;
      font-weight: 500;
      color: #8C92A0;
      margin: 0 0 18px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    tr td {
      padding: 7px 0;
      vertical-align: top;
    }
    .label {
      width: 46%;
      font-size: 12px;
      font-weight: 500;
      color: #8C92A0;
    }
    .colon {
      width: 12px;
      font-size: 12px;
      color: #8C92A0;
    }
    .value {
      font-size: 12px;
      font-weight: 600;
      text-align: right;
      color: #242A46;
      word-break: break-word;
    }
    .total {
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid #E1E4EA;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
    }
    .total-label {
      font-size: 14px;
      font-weight: 600;
    }
    .total-value {
      font-size: 24px;
      font-weight: 800;
    }
    .meta {
      margin-top: 18px;
      font-size: 11px;
      color: #8C92A0;
      line-height: 1.45;
    }
    .footer-note {
      margin-top: 10px;
      font-size: 10px;
      color: #A0A6B2;
      line-height: 1.4;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="brand">
      <div class="brand-name">${brandLabel}</div>
      <div class="brand-fast">FAST<br/>TCMB</div>
    </div>
    <p class="title">${escapeHtml(i18n.t('receipt.documentTitle'))}</p>
    <h1 class="headline">${headline}</h1>
    <p class="subheadline">${subheadline}</p>
    <table>
      ${rowsHtml}
    </table>
    <div class="total">
      <span class="total-label">${escapeHtml(i18n.t('common.amount'))}</span>
      <span class="total-value">${totalText}</span>
    </div>
    <p class="meta">${referenceText}</p>
    <p class="footer-note">${escapeHtml(i18n.t('receipt.footerNote'))}</p>
  </div>
</body>
</html>`;
}

export type ReceiptPdfResult = {
  filePath: string;
  fileName: string;
};

export async function createReceiptPdf(
  item: NormalizedTransaction,
): Promise<ReceiptPdfResult> {
  const fileName = receiptFileName(item.id);
  const result = await generatePDF({
    html: buildReceiptHtml(item),
    fileName,
    directory: 'Documents',
    base64: false,
    height: 842,
    width: 595,
    padding: 0,
    bgColor: '#FFFFFF',
  });

  if (!result.filePath) {
    throw new Error(i18n.t('receipt.pdfPathMissing'));
  }

  return {
    filePath: result.filePath,
    fileName: `${fileName}.pdf`,
  };
}

export async function shareReceiptPdf(
  filePath: string,
  fileName: string,
): Promise<boolean> {
  const url = filePath.startsWith('file://') ? filePath : `file://${filePath}`;

  try {
    const result = await Share.open({
      title: i18n.t('receipt.shareSheetTitle'),
      subject: fileName,
      url,
      type: 'application/pdf',
      filename: fileName.replace(/\.pdf$/i, ''),
      failOnCancel: false,
    });
    return Boolean(result.success) && !result.dismissedAction;
  } catch {
    return false;
  }
}
