const PRIVATE_PATHS = ["/auth", "/portal", "/astrolog", "/haritalarim", "/dogum-haritasi", "/yukselen", "/horary", "/bizden-ne-olur", "/ruh-esim", "/raporlar"];
export function isPrivateToolPath(path: string) {
  return PRIVATE_PATHS.some(prefix => path === prefix || path.startsWith(`${prefix}/`));
}