import { afterEach, describe, expect, it, vi } from 'vitest';
import { deliverReportPdf, openReportPdf } from '@/lib/report-pdf';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); });
function setup(apple = false) {
  vi.useFakeTimers();
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:report'), revokeObjectURL: vi.fn() });
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(apple ? 'iPhone' : 'Desktop');
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: apple } as MediaQueryList);
  const open = vi.spyOn(window, 'open').mockReturnValue({ opener: {} } as Window);
  return { open, blob: new Blob(['%PDF-1.7'], { type: 'application/pdf' }) };
}
describe('PDF teslimi', () => {
  it('iPhone paylaşım desteği yoksa yeni sekmeyi eşzamanlı açar', async () => {
    const { blob, open } = setup(true);
    const pending = deliverReportPdf(blob);
    expect(open).toHaveBeenCalledWith('blob:report', '_blank');
    await pending;
  });
  it('paylaşım mevcutsa dosyayı doğrudan paylaşır', async () => {
    const { blob, open } = setup(true);
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { userAgent: 'iPhone', canShare: () => true, share });
    await deliverReportPdf(blob);
    expect(share.mock.calls[0]?.[0].files[0].name).toBe('AstroSifre-rapor.pdf');
    expect(open).not.toHaveBeenCalled();
  });
  it('başarısız paylaşımın ardından kullanıcı hareketini kaybeden indirmeyi tetiklemez', async () => {
    const { blob, open } = setup(true);
    vi.stubGlobal('navigator', { canShare: () => true, share: vi.fn().mockRejectedValue(new Error('Denied')) });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await expect(deliverReportPdf(blob)).rejects.toThrow('Denied');
    expect(open).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
  });
  it('paylaşımı iptal etmek hata veya ikinci indirme oluşturmaz', async () => {
    const { blob, open } = setup(true);
    vi.stubGlobal('navigator', { canShare: () => true, share: vi.fn().mockRejectedValue(new DOMException('Cancel', 'AbortError')) });
    await expect(deliverReportPdf(blob)).resolves.toBeUndefined();
    expect(open).not.toHaveBeenCalled();
  });
  it('PDF açarken okuyucunun bağlantısını hemen iptal etmez', () => {
    const { blob, open } = setup();
    openReportPdf(blob);
    expect(open).toHaveBeenCalled();
    vi.advanceTimersByTime(30000);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(270000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:report');
  });
  it('masaüstünde dosya indirmeyi korur', async () => {
    const { blob, open } = setup();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await deliverReportPdf(blob);
    expect(click).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
  });
});