# SeedVault Production Checklist

## Pre Launch
- [ ] `npm run build` completes with zero errors
- [ ] `npm run type-check` completes with zero TypeScript errors
- [ ] All environment variables are set in Vercel
- [ ] Supabase database is running and seeded
- [ ] Admin account created via `/setup`
- [ ] 20 seed products exist in the database
- [ ] Cloudinary upload presets are created
- [ ] Razorpay account KYC is complete
- [ ] Razorpay test mode works end to end
- [ ] Resend domain is verified and emails are sending
- [ ] Domain is purchased and connected to Vercel
- [ ] SSL certificate is active
- [ ] `NEXTAUTH_URL` points to the production domain
- [ ] `robots.txt` is accessible
- [ ] `sitemap.xml` is accessible
- [ ] OG image renders correctly in validators

## Functionality
- [ ] Landing page loads fast
- [ ] Registration flow completes end to end
- [ ] KYC uploads reach Cloudinary
- [ ] Admin receives notification on KYC submit
- [ ] Admin can approve KYC and buyer gets email
- [ ] Approved buyer can browse and add to cart
- [ ] MOQ validation works in cart
- [ ] GST calculates correctly for same and different state
- [ ] Razorpay payment completes in test mode
- [ ] Order is created after payment success
- [ ] GST invoice PDF generates and downloads
- [ ] Order confirmation email sends with PDF
- [ ] Admin can update order status
- [ ] Dispatch notification reaches buyer
- [ ] Credit line payment works
- [ ] Invoice numbers are sequential
- [ ] Admin reports show correct charts

## Security
- [ ] `/admin/*` is blocked for non-admin users
- [ ] `/dashboard/*` is blocked for logged-out users
- [ ] API keys are not visible in browser DevTools
- [ ] No sensitive data is logged in production
- [ ] Rate limiting is active on auth endpoints
- [ ] File upload only accepts PDF and image types
- [ ] All form inputs are validated server side

## Mobile
- [ ] Landing page looks good on 375px screens
- [ ] Registration form is usable on mobile
- [ ] Dashboard is readable on mobile
- [ ] Cart works on mobile
- [ ] Checkout works on mobile

## Performance
- [ ] Lighthouse mobile score is above 80
- [ ] Images use lazy loading where appropriate
- [ ] No layout shift on page load
- [ ] First paint is under 2 seconds on 4G

## Post Launch
- [ ] Monitor Vercel logs for the first week
- [ ] Test with a real buyer registration
- [ ] Process the first real order manually
- [ ] Verify a real Razorpay payment
- [ ] Switch Razorpay from test to live keys
- [ ] Enable daily Supabase backup
- [ ] Share the platform with the first 5 buyers
