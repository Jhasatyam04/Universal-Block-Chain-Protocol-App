

import { NextRequest, NextResponse } from 'next/server';
import { deleteProfile } from '@/lib/profileDatabase';

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { twitter_handle } = body;

    if (!twitter_handle) {
      return NextResponse.json(
        { error: 'twitter_handle is required' },
        { status: 400 }
      );
    }

    await deleteProfile(twitter_handle);

    return NextResponse.json({
      success: true,
      message: 'Profile deleted successfully',
    });
  } catch (error: any) {
    console.error('Error in delete profile API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete profile' },
      { status: 500 }
    );
  }
}
