"use client";

import { useEffect, useState } from "react";
import { formatBid, formatClock, openAuction, placeBid, tick } from "@/lib/tour/auction.mjs";

// The auction lot at the "Auctions" stop. The clock runs only while the stop
// is on screen; a bid in the last five seconds pushes the closing time back.
export default function BidCard({ active, onBid }) {
  const [auction, setAuction] = useState(openAuction);

  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setAuction(tick), 1000);
    return () => clearInterval(timer);
  }, [active]);

  const bid = () => {
    setAuction(placeBid);
    onBid?.();
  };

  return (
    <div className="t-card t-bid">
      <p className="t-card-head">
        <span>Lot 214</span>
        <span>Try it</span>
      </p>
      <p className="t-card-title">40 stand mixers, boxed</p>
      <dl className="t-bid-figures">
        <div>
          <dt>{auction.closed ? "Closed" : "Closes in"}</dt>
          <dd className="t-bid-clock" data-testid="bid-clock">
            {formatClock(auction.left)}
          </dd>
        </div>
        <div>
          <dt>Current bid</dt>
          <dd data-testid="bid-amount">{formatBid(auction.bid)}</dd>
          <dd className="t-bid-leader" data-testid="bid-leader">
            {auction.you ? "You" : "Bidder ··27"}
          </dd>
        </div>
      </dl>
      <p className="t-bid-note" role="status">
        {auction.note}
      </p>
      <button type="button" className="t-btn t-btn--accent" onClick={bid}>
        {auction.closed ? "Run it again" : "Place a bid · +$50"}
      </button>
    </div>
  );
}
