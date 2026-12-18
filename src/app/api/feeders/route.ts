import { NextResponse, type NextRequest } from 'next/server';
import {
  DiscoCodeSchema,
  type DiscoCode,
  type FeederListResponse,
} from '@/contracts';
import { getSupplyTrackerRepository } from '@/db/repository';
import { NO_STORE_HEADERS, apiError } from '@/app/api/_lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest): Promise<NextResponse> {
  const searchParams = request.nextUrl.searchParams;
  const discoParam = searchParams.get('disco')?.trim() || undefined;
  const queryParam = searchParams.get('q')?.trim() || undefined;
  const feederIdParam = searchParams.get('feederId')?.trim() || undefined;

  let disco: DiscoCode | undefined;
  if (discoParam) {
    const parsedDisco = DiscoCodeSchema.safeParse(discoParam);
    if (!parsedDisco.success) {
      return apiError(
        400,
        'VALIDATION_ERROR',
        'Invalid "disco" filter. Expected one of: AEDC, IE, EKEDC, OTHER.',
        {
          details: { disco: ['Unsupported DisCo code filter.'] },
          headers: NO_STORE_HEADERS,
        },
      );
    }
    disco = parsedDisco.data;
  }

  try {
    const repository = getSupplyTrackerRepository();
    const feeders = await repository.listFeeders({
      disco,
      query: queryParam,
    });

    if (feederIdParam) {
      const detail = await repository.getFeederDetail(feederIdParam);
      if (!detail) {
        return apiError(
          404,
          'FEEDER_NOT_FOUND',
          `Feeder "${feederIdParam}" was not found.`,
          { headers: NO_STORE_HEADERS },
        );
      }

      const bodyWithDetail: FeederListResponse = {
        ok: true,
        data: feeders,
        detail,
      };
      return NextResponse.json(bodyWithDetail, {
        status: 200,
        headers: NO_STORE_HEADERS,
      });
    }

    const body: FeederListResponse = {
      ok: true,
      data: feeders,
    };
    return NextResponse.json(body, {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    return apiError(
      500,
      'INTERNAL_ERROR',
      'Unable to load feeder supply records right now.',
      { headers: NO_STORE_HEADERS },
    );
  }
}
