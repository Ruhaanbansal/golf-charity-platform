import { resend } from './resend'

const FROM_EMAIL = 'GolfGive <notifications@golfgive.co.uk>'

export async function sendWelcomeEmail(email: string, name: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'Welcome to GolfGive! ⛳️',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #22c55e;">Welcome to GolfGive, ${name}!</h1>
          <p>We're thrilled to have you join our community of golfers giving back.</p>
          <p>Next steps:</p>
          <ul>
            <li>Enter your Stableford scores in the dashboard.</li>
            <li>Select the charity you'd like to support.</li>
            <li>Look out for our monthly draw results!</li>
          </ul>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="background: #22c55e; color: black; padding: 12px 24px; text-decoration: none; border-radius: 9999px; font-weight: bold; display: inline-block; margin-top: 20px;">
            Go to Dashboard
          </a>
        </div>
      `
    })
  } catch (error) {
    console.error('Error sending welcome email:', error)
  }
}

export async function sendWinNotification(email: string, amount: number, month: string) {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'You WON! 🏆 GolfGive Draw Result',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #eab308;">Congratulations!</h1>
          <p>You matched numbers in the <strong>${month}</strong> draw and won a prize of:</p>
          <h2 style="font-size: 32px; color: #eab308;">£${amount.toFixed(2)}</h2>
          <p>To claim your prize, please log in to your dashboard and upload a photo of your scorecard for verification.</p>
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/winnings" style="background: #eab308; color: black; padding: 12px 24px; text-decoration: none; border-radius: 9999px; font-weight: bold; display: inline-block; margin-top: 20px;">
            Claim Prize
          </a>
        </div>
      `
    })
  } catch (error) {
    console.error('Error sending win notification:', error)
  }
}

export async function sendVerificationUpdate(email: string, status: 'approved' | 'rejected', notes?: string) {
  try {
    const isApproved = status === 'approved'
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: isApproved ? 'Prize Verified! ✅' : 'Verification Update ❌',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: ${isApproved ? '#22c55e' : '#ef4444'};">
            ${isApproved ? 'Your win has been verified!' : 'Verification update needed'}
          </h1>
          <p>${isApproved 
            ? 'Great news! Your prize payment is being processed and will be with you shortly.' 
            : 'Unfortunately, we couldn\'t verify your scorecard submission at this time.'}</p>
          ${notes ? `<p style="background: #f4f4f4; padding: 15px; border-radius: 8px; font-size: 14px;"><strong>Admin notes:</strong> ${notes}</p>` : ''}
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/winnings" style="background: black; color: white; padding: 12px 24px; text-decoration: none; border-radius: 9999px; font-weight: bold; display: inline-block; margin-top: 20px;">
            View Dashboard
          </a>
        </div>
      `
    })
  } catch (error) {
    console.error('Error sending verification update:', error)
  }
}
