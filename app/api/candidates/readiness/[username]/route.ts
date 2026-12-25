import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: { username: string } }
) {
  const username = params.username;
  const sls = 885;
  const badgeScore = 91.5;
  const authenticity = 98.4;

  const readiness = (0.4 * (sls / 1000.0)) + (0.3 * (badgeScore / 100.0)) + (0.3 * (authenticity / 100.0));
  const percentage = Math.round(readiness * 1000) / 10;

  return NextResponse.json({
    status: 'success',
    username,
    readiness_percentage: percentage,
    status_badge: 'Top 5% Verified Engineering Pool — Direct Recruiter Routing',
    components: {
      sls_weight: 0.4,
      sls_score: sls,
      badge_weight: 0.3,
      badge_score: badgeScore,
      authenticity_weight: 0.3,
      authenticity_score: authenticity
    }
  });
}

