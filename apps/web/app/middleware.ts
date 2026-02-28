export { default } from 'next-auth/middleware'

export const config = {
  matcher: ['/p/:path*', '/admin/:path*'],
}