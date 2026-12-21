export function internshipLink() {
  const configured = process.env.JALANIN_INTERNSHIP_URL?.trim()
  if (configured) {
    try {
      const url = new URL(configured)
      if (url.protocol === 'https:' && !url.username && !url.password) return url.origin
    } catch {
      // Fall back to staging only for the staging site.
    }
  }
  if (process.env.NODE_ENV === 'development' || process.env.PUBLIC_SITE_ORIGIN === 'https://staging1.jalanin.com') {
    return 'https://staging.jalanin.com'
  }
}
