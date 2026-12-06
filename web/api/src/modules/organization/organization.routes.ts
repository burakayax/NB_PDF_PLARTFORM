import { Router, type Request, type Response } from "express";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { requirePermission } from "../../lib/rbac.js";
import { csrfOriginCheck } from "../../middleware/csrf.middleware.js";
import {
  removeMember,
  getOrganization,
} from "./organization.service.js";

const router = Router();

// GET /api/org — get current organization details
router.get("/", requireAuth(), async (req, res) => {
  try {
    const user = (req as any).authUser;
    if (!user.organizationId) {
      res.status(404).json({ error: "No organization" });
      return;
    }
    const org = await getOrganization(user.organizationId);
    res.json({ org });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// ESKİ ÜYE DAVETİ KAPALI (2026-12-01): bu yol koltuk ücreti ve ekip havuzu kurallarını
// atlıyordu. Davetler yalnız /api/team üzerinden yapılır; arayüz bu uçları kullanmıyor.
function inviteMoved(_req: Request, res: Response) {
  res.status(410).json({ error: "Davetler Ekip sayfasından yapılır." });
}
router.post("/invite", csrfOriginCheck, requireAuth(), inviteMoved);
router.get("/invite/accept/:token", requireAuth(), inviteMoved);

// DELETE /api/org/members/:userId — remove a member
router.delete(
  "/members/:userId",
  csrfOriginCheck,
  requireAuth(),
  requirePermission("remove_members"),
  async (req, res) => {
    try {
      const user = (req as any).authUser;
      const userId = Array.isArray(req.params.userId) ? req.params.userId[0] : req.params.userId;

      await removeMember(user.organizationId, userId as string, user.orgRole);
      res.json({ message: "Üye kaldırıldı." });
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  },
);

export default router;
