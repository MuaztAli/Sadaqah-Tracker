export type CampaignStatus = "open" | "closed" | "delivered";
export type PledgeStatus = "pending" | "approved" | "rejected";

export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

export interface Campaign {
  id: number;
  title: string;
  category: string;
  target_amount: number;
  verified_amount: number;
  remaining_amount?: number;
  status: CampaignStatus;
  proof_image_url: string | null;
  created_at: string;
}

export interface Pledge {
  id: number;
  campaign_id: number;
  campaign_status: CampaignStatus;
  amount: number;
  reference_number: string;
  receipt_url: string;
  is_anonymous: boolean;
  status: PledgeStatus;
  created_at: string;
}

export interface CampaignsResponse {
  campaigns: Campaign[];
}

export interface PledgeCreateResponse {
  id: number;
  campaign_id: number;
  amount: number;
  status: "pending";
}

export interface PendingPledgesResponse {
  pledges: Pledge[];
}

export interface AdminLoginResponse {
  token: string;
  admin: {
    id: number;
    name: string;
    role: string;
  };
}

export interface ReviewPledgeResponse {
  pledge: { id: number; status: "approved" | "rejected" };
  campaign: {
    id: number;
    verified_amount: number;
    target_amount: number;
    status: CampaignStatus;
  };
}
