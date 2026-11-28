import { cookies } from "next/headers";
import { fetchWithAuth } from "@/lib/api-url";
import { getUserIdFromStore, hasAuthCookieFromStore } from "@/lib/auth";

function toList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeVideo(video) {
  if (typeof video === "string") {
    return video ? { video_url: video, title: "", subtitle: "" } : null;
  }

  const video_url = video?.video_url || video?.url || "";
  if (!video_url) return null;

  return {
    video_url,
    title: text(video.documentTypeNameAr) || text(video.video_type),
    subtitle: text(video.damageAr),
  };
}

export async function GET(_request, { params }) {
  const cookieStore = await cookies();

  if (!hasAuthCookieFromStore(cookieStore)) {
    return Response.json({ message: "سجّل دخولك لعرض الفيديو" }, { status: 401 });
  }

  const { cardId } = await params;

  if (!cardId) {
    return Response.json({ message: "رقم التقرير مطلوب" }, { status: 400 });
  }

  const userId = getUserIdFromStore(cookieStore);

  if (!userId) {
    return Response.json({ message: "لم يتم العثور على حساب المستخدم." }, { status: 400 });
  }

  try {
    const { unauthorized, response } = await fetchWithAuth(cookieStore, `api/Card/GetCardbyClientId?id=${encodeURIComponent(userId)}`, {
      method: "POST",
    });

    if (unauthorized) {
      return Response.json({ message: "سجّل دخولك لعرض الفيديو" }, { status: 401 });
    }

    if (!response?.ok) {
      return Response.json({ message: "تعذر تحميل الفيديو", success: false }, { status: response?.status || 502 });
    }

    const data = await response.json().catch(() => null);
    const card = toList(data).find((item) => String(item?.cardNumber) === String(cardId) || String(item?.id) === String(cardId));
    const videos = (Array.isArray(card?.videos) ? card.videos : []).map(normalizeVideo).filter(Boolean);

    return Response.json({
      success: true,
      data: { videos },
    });
  } catch (error) {
    return Response.json({ message: error.message || "تعذر تحميل الفيديو", success: false }, { status: 500 });
  }
}
