// An in-browser copy of the Auction Platform API's demo data and bidding rules.
// The playground uses it only when the real API is not configured or not reachable
// (free hosting sleeps when idle), and labels every simulated response as such.

type Response = { status: number; body: unknown };

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const iso = (ms: number) => new Date(ms).toISOString();

type Auction = {
  id: number;
  lotNumber: string;
  vehicle: { make: string; model: string; variant: string; year: number; transmission: string; fuel: string; mileageKm: number; color: string; grade: string; location: string };
  startingPrice: number;
  reservePrice: number;
  bidIncrement: number;
  startsAt: number;
  endsAt: number;
  bids: { id: number; bidder: string; amount: number; placedAt: number }[];
  extensions: number;
};

const USERS: Record<string, { id: number; name: string; role: string }> = {
  'admin@demo.test': { id: 1, name: 'Demo Admin', role: 'admin' },
  'budi@demo.test': { id: 2, name: 'Budi Santoso', role: 'buyer' },
  'sari@demo.test': { id: 3, name: 'Sari Wulandari', role: 'buyer' },
  'andi@demo.test': { id: 4, name: 'Andi Pratama', role: 'buyer' },
};

const mask = (name: string) => `${name[0]}***${name.at(-1)}`;

function createState(now: number) {
  let bidId = 1;
  const make = (
    id: number, lotNumber: string, vehicle: Auction['vehicle'], startingPrice: number, reservePrice: number, bidIncrement: number,
    startsIn: number, endsIn: number, bids: [string, number][],
  ): Auction => {
    const startsAt = now + startsIn;
    const endsAt = now + endsIn;
    const until = Math.min(now, endsAt) - MINUTE;
    return {
      id, lotNumber, vehicle, startingPrice, reservePrice, bidIncrement, startsAt, endsAt, extensions: 0,
      bids: bids.map(([bidder, amount], i) => ({ id: bidId++, bidder, amount, placedAt: startsAt + ((until - startsAt) * (i + 1)) / (bids.length + 1) })),
    };
  };
  const v = (make: string, model: string, variant: string, year: number, transmission: string, fuel: string, mileageKm: number, color: string, grade: string, location: string) =>
    ({ make, model, variant, year, transmission, fuel, mileageKm, color, grade, location });

  const auctions = [
    make(1001, 'JKT-24101', v('Toyota', 'Avanza', '1.5 G', 2021, 'CVT', 'Petrol', 48200, 'Silver', 'B', 'Jakarta Timur'), 145e6, 165e6, 5e5, -2 * HOUR, 3 * HOUR,
      [['Budi Santoso', 145e6], ['Sari Wulandari', 145.5e6], ['Budi Santoso', 146.5e6]]),
    make(1002, 'TNG-24102', v('Honda', 'HR-V', '1.5 SE', 2020, 'CVT', 'Petrol', 61500, 'White', 'A', 'Tangerang'), 255e6, 268e6, 1e6, -5 * HOUR, 45 * MINUTE,
      [['Andi Pratama', 255e6], ['Sari Wulandari', 257e6], ['Andi Pratama', 260e6], ['Sari Wulandari', 262e6], ['Budi Santoso', 270e6]]),
    make(1003, 'SBY-24103', v('Mitsubishi', 'Xpander', 'Ultimate', 2022, 'AT', 'Petrol', 32000, 'Black', 'B', 'Surabaya'), 220e6, 235e6, 1e6, -HOUR, 26 * HOUR, []),
    make(1004, 'BDG-24104', v('Toyota', 'Fortuner', '2.4 VRZ', 2019, 'AT', 'Diesel', 88000, 'White', 'B', 'Bandung'), 390e6, 410e6, 2e6, -20 * HOUR, 6 * MINUTE,
      [['Sari Wulandari', 390e6], ['Andi Pratama', 394e6]]),
    make(1005, 'JKT-24105', v('Toyota', 'Kijang Innova Zenix', '2.0 Q HV', 2023, 'CVT', 'Hybrid', 21000, 'Attitude Black', 'A', 'Jakarta Utara'), 480e6, 505e6, 2e6, -30 * MINUTE, 9 * HOUR,
      [['Andi Pratama', 480e6]]),
    make(1006, 'MDN-24106', v('Daihatsu', 'Terios', '1.5 R', 2020, 'MT', 'Petrol', 57300, 'Red', 'C', 'Medan'), 160e6, 172e6, 5e5, 22 * HOUR, 46 * HOUR, []),
    make(1007, 'JKT-24090', v('Suzuki', 'Ertiga', '1.5 GX', 2019, 'MT', 'Petrol', 74100, 'Grey', 'C', 'Jakarta Barat'), 135e6, 140e6, 5e5, -26 * HOUR, -2 * HOUR,
      [['Budi Santoso', 135e6], ['Andi Pratama', 137.5e6], ['Budi Santoso', 141e6]]),
    make(1008, 'SMG-24091', v('Honda', 'Brio', 'RS', 2021, 'CVT', 'Petrol', 39800, 'Yellow', 'B', 'Semarang'), 150e6, 162e6, 5e5, -30 * HOUR, -5 * HOUR,
      [['Sari Wulandari', 150e6], ['Andi Pratama', 152e6]]),
  ];

  const fleet = [
    { id: 'FLT-01', plate: 'B 1734 TRK', model: 'Toyota Hiace Commuter', driver: 'Rudi H.', deviceId: 'trk-001', speedKph: 40, lat: -6.239, lng: 106.993, heading: 57, ago: 30 * 1000, points: 41, distanceKm: 13.8 },
    { id: 'FLT-02', plate: 'B 9021 TRK', model: 'Mitsubishi L300', driver: 'Agus S.', deviceId: 'trk-002', speedKph: 0, lat: -6.3112, lng: 107.1523, heading: 124, ago: 2 * MINUTE, points: 25, distanceKm: 3.9 },
    { id: 'FLT-03', plate: 'D 4410 TRK', model: 'Isuzu Elf NMR', driver: 'Dedi K.', deviceId: 'trk-003', speedKph: 52, lat: -6.89, lng: 107.66, heading: 57, ago: 3 * HOUR, points: 17, distanceKm: 5.5 },
  ].map(({ ago, speedKph, lat, lng, heading, points, distanceKm, ...vehicle }) => ({
    ...vehicle,
    status: ago > 15 * MINUTE ? 'offline' : speedKph > 3 ? 'moving' : 'idle',
    lastPosition: { lat, lng, heading, speedKph, recordedAt: iso(now - ago) },
    trip: { points, distanceKm },
  }));

  const day = 24 * HOUR;
  const documents = [
    { id: 5, number: '002/IT/MEMO/X/2026', division: 'IT', type: 'MEMO', typeLabel: 'Internal memo', title: 'Rotation of API signing keys', issuedAt: iso(now - 6 * day), issuedBy: 'Demo Admin' },
    { id: 3, number: '001/IT/BA/IX/2026', division: 'IT', type: 'BA', typeLabel: 'Minutes', title: 'Minutes: Azure login migration go-live review', issuedAt: iso(now - 33 * day), issuedBy: 'Demo Admin' },
    { id: 1, number: '001/IT/MEMO/VIII/2026', division: 'IT', type: 'MEMO', typeLabel: 'Internal memo', title: 'Scheduled maintenance window for the auction platform', issuedAt: iso(now - 64 * day), issuedBy: 'Demo Admin' },
  ];

  return { auctions, fleet, documents, nextBidId: bidId };
}

export function createSimulator(start = Date.now()) {
  const state = createState(start);
  const idempotency = new Map<string, { fingerprint: string; body: unknown }>();

  const statusOf = (a: Auction, now: number) => (now < a.startsAt ? 'scheduled' : now >= a.endsAt ? 'closed' : 'live');
  const current = (a: Auction) => a.bids.at(-1);
  const minimum = (a: Auction) => (a.bids.length ? current(a)!.amount + a.bidIncrement : a.startingPrice);

  const view = (a: Auction, viewer?: string) => {
    const now = Date.now();
    const status = statusOf(a, now);
    const top = current(a);
    const price = top?.amount ?? a.startingPrice;
    return {
      id: a.id,
      lotNumber: a.lotNumber,
      title: `${a.vehicle.year} ${a.vehicle.make} ${a.vehicle.model} ${a.vehicle.variant}`,
      vehicle: a.vehicle,
      status,
      startingPrice: a.startingPrice,
      currentPrice: price,
      bidIncrement: a.bidIncrement,
      minimumNextBid: status === 'live' ? minimum(a) : null,
      reserveMet: !!top && price >= a.reservePrice,
      bidCount: a.bids.length,
      highestBidder: top ? mask(top.bidder) : null,
      ...(viewer && { youAreHighest: top?.bidder === viewer }),
      startsAt: iso(a.startsAt),
      endsAt: iso(a.endsAt),
      extensions: a.extensions,
      timeRemainingMs: status === 'live' ? a.endsAt - now : 0,
      ...(status === 'closed' && {
        closedAt: iso(a.endsAt),
        outcome: !top ? 'no_bids' : price >= a.reservePrice ? 'sold' : 'reserve_not_met',
      }),
    };
  };

  const error = (status: number, code: string, message: string, details?: object): Response =>
    ({ status, body: { error: { code, message, ...(details && { details }) } } });

  const find = (id: string) => state.auctions.find((a) => a.id === Number(id));
  // the simulator's "token" is just the demo user's email
  const userOf = (token?: string) => (token?.startsWith('sim.') ? Object.entries(USERS).find(([email]) => `sim.${email}` === token) : undefined);

  return function handle(method: string, url: string, { body, token, idempotencyKey }: { body?: any; token?: string; idempotencyKey?: string } = {}): Response {
    const { pathname, searchParams } = new URL(url, 'http://simulator');
    const path = pathname.replace(/^\/api\/v1/, '');
    const viewer = userOf(token)?.[1].name;
    let match: RegExpMatchArray | null;

    if (method === 'GET' && path === '/auctions') {
      const status = searchParams.get('status');
      const limit = Math.min(100, Number(searchParams.get('limit')) || 20);
      const items = state.auctions.map((a) => view(a, viewer)).filter((a) => !status || a.status === status)
        .sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt));
      return { status: 200, body: { data: items.slice(0, limit), meta: { page: 1, limit, total: items.length, totalPages: Math.ceil(items.length / limit) || 1 } } };
    }

    if (method === 'GET' && (match = path.match(/^\/auctions\/(\d+)$/))) {
      const auction = find(match[1]);
      return auction ? { status: 200, body: { data: view(auction, viewer) } } : error(404, 'not_found', 'Auction not found');
    }

    if (method === 'GET' && (match = path.match(/^\/auctions\/(\d+)\/bids$/))) {
      const auction = find(match[1]);
      if (!auction) return error(404, 'not_found', 'Auction not found');
      const limit = Number(searchParams.get('limit')) || 50;
      const bids = [...auction.bids].reverse().map((b) => ({ id: b.id, amount: b.amount, bidder: mask(b.bidder), placedAt: iso(b.placedAt) }));
      return { status: 200, body: { data: bids.slice(0, limit), meta: { page: 1, limit, total: bids.length, totalPages: Math.ceil(bids.length / limit) || 1 } } };
    }

    if (method === 'POST' && path === '/auth/login') {
      const user = USERS[String(body?.email ?? '').toLowerCase()];
      if (!user || body?.password !== 'demo-password') return error(401, 'unauthorized', 'Email or password is incorrect');
      return {
        status: 200,
        body: { user: { id: user.id, name: user.name, email: body.email, role: user.role }, accessToken: `sim.${body.email}`, tokenType: 'Bearer', expiresIn: 3600 },
      };
    }

    if (method === 'POST' && (match = path.match(/^\/auctions\/(\d+)\/bids$/))) {
      const user = userOf(token);
      if (!user) return error(401, 'unauthorized', 'Authentication required');
      const [, { name, role }] = user;
      const amount = Number(body?.amount);

      const cacheKey = idempotencyKey && `${name}:${idempotencyKey}`;
      if (cacheKey && idempotency.has(cacheKey)) {
        const saved = idempotency.get(cacheKey)!;
        if (saved.fingerprint !== `${match[1]}:${amount}`) return error(409, 'idempotency_key_reused', 'This Idempotency-Key was already used for a different bid');
        return { status: 200, body: saved.body };
      }

      if (role !== 'buyer') return error(403, 'forbidden', 'Only buyer accounts can bid');
      const auction = find(match[1]);
      if (!auction) return error(404, 'not_found', 'Auction not found');
      const now = Date.now();
      const status = statusOf(auction, now);
      if (status !== 'live') return error(409, 'auction_not_live', `This auction is ${status}`);
      if (current(auction)?.bidder === name) return error(409, 'already_highest_bidder', 'You already hold the highest bid');
      if (!Number.isInteger(amount)) return error(422, 'validation_failed', 'The request has invalid fields', { amount: 'must be a whole number' });
      const min = minimum(auction);
      if (amount < min) return error(422, 'validation_failed', `Bid must be at least ${min}`, { amount: `minimum bid is ${min}`, minimumBid: min });
      if ((amount - auction.startingPrice) % auction.bidIncrement !== 0) {
        return error(422, 'validation_failed', `Bid must go up in steps of ${auction.bidIncrement}`, { amount: `must be startingPrice + n x ${auction.bidIncrement}` });
      }

      const extended = auction.endsAt - now <= 2 * MINUTE;
      if (extended) {
        auction.endsAt = Math.max(auction.endsAt, now + 2 * MINUTE);
        auction.extensions += 1;
      }
      const bid = { id: state.nextBidId++, bidder: name, amount, placedAt: now };
      auction.bids.push(bid);

      const result = { data: { bid: { id: bid.id, amount, placedAt: iso(now) }, auction: view(auction, name), extended } };
      if (cacheKey) idempotency.set(cacheKey, { fingerprint: `${match[1]}:${amount}`, body: { data: { ...result.data, replayed: true } } });
      return { status: 201, body: result };
    }

    if (method === 'GET' && path === '/fleet/vehicles') return { status: 200, body: { data: state.fleet } };

    if (method === 'GET' && path === '/documents') {
      const division = searchParams.get('division');
      const items = state.documents.filter((d) => !division || d.division === division);
      return { status: 200, body: { data: items, meta: { page: 1, limit: 20, total: items.length, totalPages: 1 } } };
    }

    return error(404, 'not_found', `No route for ${method} ${pathname}`);
  };
}
