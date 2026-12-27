export type CampaignStatus = "open" | "closed" | "delivered";
export type PledgeStatus = "pending" | "approved" | "rejected";

export interface Campaign {
  id: number;
  title: string;
  category: string;
  target_amount: number;
  verified_amount: number;
  remaining_amount: number;
  status: CampaignStatus;
  proof_image_url: string | null;
  created_at: string;
}

export interface Pledge {
  id: number;
  campaign_id: number;
  amount: number;
  reference_number: string;
  receipt_url: string;
  is_anonymous: boolean;
  status: PledgeStatus;
  created_at: string;
}
