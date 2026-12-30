"""Generates MODEVA Application Development SRS (V1.0) matching the N08 academic form.

Outputs:
1. 41 crisp UML PNG diagrams in docs/04-requirements-specification/srs-diagrams/
   (1 Use Case Overview + 20 Swimlane Activity Diagrams + 20 BCE Sequence Diagrams)
2. Ready-to-submit Word document: exports/word/MODEVA_ApplicationDevelopment_SRS.docx
3. Markdown companion: docs/04-requirements-specification/SRS_APPLICATION_DEVELOPMENT.md
"""
from __future__ import annotations

import textwrap
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Ellipse, FancyBboxPatch, Polygon, Rectangle

from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Inches, Pt, RGBColor

from srs_spec_data import ACTORS, FR_STATUS, USE_CASES

ROOT = Path(__file__).resolve().parents[1]
DIAG_DIR = ROOT / "docs/04-requirements-specification/srs-diagrams"
WORD_OUT = ROOT / "exports/word/MODEVA_ApplicationDevelopment_SRS.docx"
MD_OUT = ROOT / "docs/04-requirements-specification/SRS_APPLICATION_DEVELOPMENT.md"

DIAG_DIR.mkdir(parents=True, exist_ok=True)
WORD_OUT.parent.mkdir(parents=True, exist_ok=True)

plt.rcParams["font.family"] = "Arial"
plt.rcParams["axes.unicode_minus"] = False

BLUE_FILL = "#72C8ED"
BLUE_EDGE = "#1B5E7A"
YELLOW_FILL = "#FFF2B2"
YELLOW_EDGE = "#A67C00"
TEXT_DARK = "#111827"
LINE_DARK = "#1F2937"


def wrap(text: str, width: int) -> str:
    return "\n".join(textwrap.wrap(text, width=width, break_long_words=False))


def draw_stick_actor(ax, x: float, y: float, label: str, scale: float = 1.0, fontsize: float = 8.5):
    """Draw a clean UML stick-figure actor centered at (x, y)."""
    r = 0.24 * scale
    ax.add_patch(Circle((x, y + 0.58 * scale), r, facecolor="#9ADBF5", edgecolor=BLUE_EDGE, linewidth=1.3, zorder=5))
    ax.plot([x, x], [y + 0.34 * scale, y - 0.16 * scale], color=BLUE_EDGE, lw=1.4, zorder=5)
    ax.plot([x - 0.34 * scale, x + 0.34 * scale], [y + 0.16 * scale, y + 0.16 * scale], color=BLUE_EDGE, lw=1.4, zorder=5)
    ax.plot([x, x - 0.28 * scale], [y - 0.16 * scale, y - 0.62 * scale], color=BLUE_EDGE, lw=1.4, zorder=5)
    ax.plot([x, x + 0.28 * scale], [y - 0.16 * scale, y - 0.62 * scale], color=BLUE_EDGE, lw=1.4, zorder=5)
    ax.text(x, y - 0.84 * scale, label, ha="center", va="top", fontsize=fontsize, fontweight="bold", color=TEXT_DARK, zorder=6)


def render_use_case_overview(out_path: Path):
    """Render Visual-Paradigm-style UML Use Case Overview covering all 20 MODEVA UCs."""
    fig, ax = plt.subplots(figsize=(15.5, 10.2), dpi=220)
    ax.set_xlim(0, 22)
    ax.set_ylim(0, 14.5)
    ax.axis("off")

    # System boundary frame
    ax.add_patch(Rectangle((3.1, 0.55), 15.8, 13.45, facecolor="#FCFEFF", edgecolor="#334155", linewidth=1.6, zorder=1))
    ax.text(11.0, 13.68, "Hệ thống Thương mại Điện tử & Quản lý Bán hàng Thời trang MODEVA", ha="center", va="center", fontsize=12.5, fontweight="bold", color="#0F172A", zorder=3)

    # Subtle module group bands inside boundary
    groups = [
        (3.35, 10.55, 15.3, 2.75, "Phân hệ Xác thực & Tài khoản", "#FFFBEB"),
        (3.35, 7.15, 7.5, 3.15, "Phân hệ Khám phá & Mua sắm", "#F0F9FF"),
        (11.15, 4.15, 7.5, 6.15, "Phân hệ Bán hàng, Xử lý đơn & Hậu mãi", "#F0F9FF"),
        (3.35, 0.85, 7.5, 6.05, "Phân hệ Sản phẩm, Kho, RBAC & Báo cáo", "#F8FAFC"),
    ]
    for gx, gy, gw, gh, title, bg in groups:
        ax.add_patch(FancyBboxPatch((gx, gy), gw, gh, boxstyle="round,pad=0.06,rounding_size=0.18", facecolor=bg, edgecolor="#CBD5E1", linewidth=0.9, linestyle="--", zorder=1))
        ax.text(gx + 0.2, gy + gh - 0.24, title, ha="left", va="top", fontsize=8.2, fontweight="bold", color="#475569", zorder=2)

    # Actors (3 on left, 3 on right)
    actors_pos = {
        "guest": (1.45, 11.75, "Khách vãng lai\n(Guest)"),
        "customer": (1.45, 8.2, "Khách hàng\n(Customer)"),
        "sales": (1.45, 3.9, "Nhân viên\nbán hàng\n(Sales Staff)"),
        "warehouse": (20.55, 10.6, "Nhân viên kho\n(Warehouse)"),
        "manager": (20.55, 6.4, "Quản lý\ncửa hàng\n(Store Manager)"),
        "admin": (20.55, 2.2, "Quản trị\nhệ thống\n(Admin)"),
    }
    for _, (ax_x, ax_y, label) in actors_pos.items():
        draw_stick_actor(ax, ax_x, ax_y, label, scale=0.82, fontsize=8.4)

    # Use case ellipses (id: (x, y, w, h, label, is_auth))
    uc_nodes = {
        "UC001": (11.0, 11.85, 3.1, 0.96, "UC001\nĐăng nhập", True),
        "UC002": (6.1, 11.85, 3.3, 0.96, "UC002\nĐăng ký tài khoản", True),
        "UC003": (15.8, 12.15, 2.8, 0.85, "UC003\nĐăng xuất", True),
        "UC004": (15.8, 11.05, 3.4, 0.85, "UC004\nHồ sơ & Sổ địa chỉ", True),
        # Shopping
        "UC005": (5.35, 9.25, 3.45, 0.92, "UC005\nTìm kiếm, lọc & xem SP", False),
        "UC006": (8.95, 9.25, 3.15, 0.92, "UC006\nGiỏ hàng & Báo giá", False),
        "UC007": (5.35, 7.95, 3.45, 0.92, "UC007\nĐặt hàng (COD/MoMo)", False),
        "UC008": (8.95, 7.95, 3.15, 0.92, "UC008\nĐơn cá nhân & Chính sách", False),
        # Sales / Orders / Aftersales
        "UC009": (13.0, 9.15, 3.2, 0.88, "UC009\nTiếp nhận POS/Social", False),
        "UC010": (16.65, 9.15, 3.2, 0.88, "UC010\nXác nhận & Phân công", False),
        "UC011": (13.0, 7.85, 3.2, 0.88, "UC011\nSoạn, Xuất & Giao hàng", False),
        "UC012": (16.65, 7.85, 3.2, 0.88, "UC012\nĐối chiếu MoMo / COD", False),
        "UC013": (13.0, 6.45, 3.2, 0.88, "UC013\nHủy đơn trước/sau giao", False),
        "UC014": (16.65, 6.45, 3.2, 0.88, "UC014\nTrả hàng & Hoàn tiền", False),
        "UC015": (14.85, 5.05, 3.6, 0.88, "UC015\nPhản ánh giao hàng", False),
        # Admin / Catalogue / Stock / Reports
        "UC016": (7.1, 5.95, 4.1, 0.82, "UC016\nQuản lý SP, 5 size S–XXL & Bảng đo", False),
        "UC017": (7.1, 4.78, 4.1, 0.82, "UC017\nNhập kho & Kiểm định (+Q/+H)", False),
        "UC018": (7.1, 3.45, 4.1, 0.82, "UC018\nKiểm kê & Điều chỉnh tồn kho", False),
        "UC019": (7.1, 2.25, 4.1, 0.82, "UC019\nNhân viên & Phân quyền RBAC", False),
        "UC020": (7.1, 1.18, 4.1, 0.78, "UC020\nBáo cáo vận hành (RPT-01..10)", False),
    }

    # Actor-to-UC associations
    links = [
        ("guest", ["UC001", "UC002"]),
        ("customer", ["UC001", "UC003", "UC004", "UC005", "UC006", "UC007", "UC008", "UC013", "UC014", "UC015"]),
        ("sales", ["UC001", "UC003", "UC009", "UC010", "UC012", "UC013", "UC015"]),
        ("warehouse", ["UC001", "UC003", "UC011", "UC014", "UC016", "UC017", "UC018"]),
        ("manager", ["UC001", "UC003", "UC010", "UC011", "UC012", "UC013", "UC014", "UC015", "UC016", "UC017", "UC018", "UC020"]),
        ("admin", ["UC001", "UC003", "UC019"]),
    ]

    for actor_key, uc_ids in links:
        ax_x, ax_y, _ = actors_pos[actor_key]
        sx = ax_x + 0.55 if ax_x < 10 else ax_x - 0.55
        sy = ax_y + 0.1
        for uid in uc_ids:
            ux, uy, uw, _, _, _ = uc_nodes[uid]
            tx = ux - uw / 2 if ax_x < 10 else ux + uw / 2
            ax.plot([sx, tx], [sy, uy], color="#64748B", linewidth=0.72, alpha=0.72, zorder=2)

    # <<include>> & <<extend>> relationships
    rel_arrows = [
        ("UC007", "UC006", "<<include>>"),
        ("UC013", "UC008", "<<extend>>"),
        ("UC014", "UC008", "<<extend>>"),
        ("UC015", "UC008", "<<extend>>"),
        ("UC018", "UC017", "<<extend>>"),
    ]
    for src, dst, tag in rel_arrows:
        x1, y1, _, _, _, _ = uc_nodes[src]
        x2, y2, _, _, _, _ = uc_nodes[dst]
        ax.annotate(
            "",
            xy=(x2, y2),
            xytext=(x1, y1),
            arrowprops=dict(arrowstyle="->", linestyle="--", color="#0F766E", lw=1.0, shrinkA=24, shrinkB=24),
            zorder=3,
        )
        mx, my = (x1 + x2) / 2 + (0.72 if abs(x1 - x2) < 0.2 else 0), (y1 + y2) / 2 + (0.0 if abs(x1 - x2) < 0.2 else 0.14)
        ax.text(mx, my, tag, ha="center", va="center", fontsize=6.8, style="italic", color="#0F766E", bbox=dict(facecolor="white", edgecolor="none", pad=0.6, alpha=0.85), zorder=4)

    # Draw UC ellipses on top
    for uid, (ux, uy, uw, uh, label, is_auth) in uc_nodes.items():
        fc = YELLOW_FILL if is_auth else BLUE_FILL
        ec = YELLOW_EDGE if is_auth else BLUE_EDGE
        ax.add_patch(Ellipse((ux, uy), uw, uh, facecolor=fc, edgecolor=ec, linewidth=1.25, zorder=5))
        ax.text(ux, uy, label, ha="center", va="center", fontsize=7.6, fontweight="bold", color=TEXT_DARK, zorder=6)

    # Legend note at bottom
    ax.text(
        11.0,
        0.2,
        "Ghi chú: Mọi Use Case nghiệp vụ (UC003–UC020) đều yêu cầu đã xác thực phiên qua UC001_Đăng nhập (<<include>>). Tổng 20 Use Case phủ 31/31 Core FR.",
        ha="center",
        va="center",
        fontsize=8.2,
        style="italic",
        color="#334155",
    )

    fig.tight_layout(pad=0.25)
    fig.savefig(out_path, dpi=220, facecolor="white")
    plt.close(fig)


def draw_rounded_box(ax, cx: float, cy: float, w: float, h: float, text: str, fontsize: float = 8.4):
    ax.add_patch(
        FancyBboxPatch(
            (cx - w / 2, cy - h / 2),
            w,
            h,
            boxstyle="round,pad=0.05,rounding_size=0.22",
            facecolor=BLUE_FILL,
            edgecolor=BLUE_EDGE,
            linewidth=1.35,
            zorder=4,
        )
    )
    ax.text(cx, cy, text, ha="center", va="center", fontsize=fontsize, color=TEXT_DARK, zorder=5)


def draw_arrow(ax, p1, p2, label: str = "", label_offset=(0, 0)):
    ax.annotate(
        "",
        xy=p2,
        xytext=p1,
        arrowprops=dict(arrowstyle="->,head_width=0.26,head_length=0.32", color=LINE_DARK, lw=1.2),
        zorder=3,
    )
    if label:
        mx = (p1[0] + p2[0]) / 2 + label_offset[0]
        my = (p1[1] + p2[1]) / 2 + label_offset[1]
        ax.text(mx, my, label, ha="center", va="center", fontsize=7.8, color=TEXT_DARK, bbox=dict(facecolor="white", edgecolor="none", pad=0.8), zorder=6)


def render_activity_diagram(uc: dict, out_path: Path):
    """Render 2-swimlane Visual-Paradigm-style UML Activity Diagram (Actor | Hệ thống)."""
    fig, ax = plt.subplots(figsize=(11.2, 6.2), dpi=220)
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 8.2)
    ax.axis("off")

    # Outer swimlane frame (matching reference page 11)
    ax.add_patch(Rectangle((0.25, 0.25), 13.5, 7.7, facecolor="white", edgecolor="#111827", linewidth=1.4, zorder=1))
    ax.plot([0.25, 13.75], [7.42, 7.42], color="#111827", lw=1.3, zorder=2)
    ax.plot([5.85, 5.85], [0.25, 7.95], color="#111827", lw=1.3, zorder=2)

    ax.text(3.05, 7.68, uc["actor_short"], ha="center", va="center", fontsize=9.8, fontweight="bold", color=TEXT_DARK)
    ax.text(9.8, 7.68, "Hệ thống MODEVA", ha="center", va="center", fontsize=9.8, fontweight="bold", color=TEXT_DARK)

    # Start node in Actor lane
    ax.add_patch(Circle((3.05, 6.95), 0.19, facecolor="#111827", edgecolor="#111827", zorder=5))

    # Actor actions (3 boxes in left lane)
    a1, a2, a3 = [wrap(t, 28) for t in uc["act_actor"]]
    s1, s2, s_ok, s_err = [wrap(t, 30) for t in uc["act_sys"]]

    w_a, h_a = 4.3, 0.86
    w_s, h_s = 4.5, 0.88

    # Positions
    p_a1 = (3.05, 5.95)
    p_s1 = (9.6, 5.95)
    p_a2 = (3.05, 4.55)
    p_a3 = (3.05, 3.15)
    p_s2 = (9.6, 3.15)
    p_dec = (9.6, 1.98)
    p_ok = (7.95, 0.92)
    p_err = (11.65, 0.92)
    p_end = (6.35, 0.92)

    draw_rounded_box(ax, *p_a1, w_a, h_a, a1)
    draw_rounded_box(ax, *p_s1, w_s, h_s, s1)
    draw_rounded_box(ax, *p_a2, w_a, h_a, a2)
    draw_rounded_box(ax, *p_a3, w_a, h_a, a3)
    draw_rounded_box(ax, *p_s2, w_s, h_s, s2)
    draw_rounded_box(ax, *p_ok, 2.7, 0.9, wrap(uc["act_sys"][2], 20), fontsize=7.6)
    draw_rounded_box(ax, *p_err, 3.1, 0.9, wrap(uc["act_sys"][3], 23), fontsize=7.6)

    # Decision diamond
    dx, dy = p_dec
    diamond = Polygon([(dx, dy + 0.3), (dx + 0.32, dy), (dx, dy - 0.3), (dx - 0.32, dy)], facecolor=BLUE_FILL, edgecolor=BLUE_EDGE, linewidth=1.3, zorder=5)
    ax.add_patch(diamond)

    # End node (bullseye)
    ax.add_patch(Circle(p_end, 0.2, facecolor="white", edgecolor="#111827", linewidth=1.4, zorder=5))
    ax.add_patch(Circle(p_end, 0.11, facecolor="#111827", edgecolor="#111827", zorder=6))

    # Arrows
    draw_arrow(ax, (3.05, 6.76), (3.05, 5.95 + h_a / 2))
    draw_arrow(ax, (3.05 + w_a / 2, 5.95), (9.6 - w_s / 2, 5.95))
    # s1 down-left to a2
    ax.plot([9.6, 9.6], [5.95 - h_s / 2, 4.55], color=LINE_DARK, lw=1.2, zorder=3)
    draw_arrow(ax, (9.6, 4.55), (3.05 + w_a / 2, 4.55))
    draw_arrow(ax, (3.05, 4.55 - h_a / 2), (3.05, 3.15 + h_a / 2))
    draw_arrow(ax, (3.05 + w_a / 2, 3.15), (9.6 - w_s / 2, 3.15))
    draw_arrow(ax, (9.6, 3.15 - h_s / 2), (dx, dy + 0.3))

    # Decision -> OK (left)
    ax.plot([dx - 0.32, p_ok[0]], [dy, dy], color=LINE_DARK, lw=1.2, zorder=3)
    draw_arrow(ax, (p_ok[0], dy), (p_ok[0], p_ok[1] + 0.45))
    ax.text((dx - 0.32 + p_ok[0]) / 2 - 0.25, dy + 0.2, f"[{uc['act_cond']}]", ha="center", va="center", fontsize=7.6, color="#0F5132", fontweight="bold")
    draw_arrow(ax, (p_ok[0] - 1.35, p_ok[1]), (p_end[0] + 0.2, p_end[1]))

    # Decision -> Error (right)
    ax.plot([dx + 0.32, p_err[0]], [dy, dy], color=LINE_DARK, lw=1.2, zorder=3)
    draw_arrow(ax, (p_err[0], dy), (p_err[0], p_err[1] + 0.45))
    ax.text((dx + 0.32 + p_err[0]) / 2 + 0.1, dy + 0.2, "[Không hợp lệ]", ha="center", va="center", fontsize=7.6, color="#991B1B", fontweight="bold")

    # Loop-back from error box along right edge back to s1
    rx = 13.45
    ax.plot([p_err[0] + 1.55, rx, rx], [p_err[1], p_err[1], 5.95], color=LINE_DARK, lw=1.15, zorder=3)
    draw_arrow(ax, (rx, 5.95), (9.6 + w_s / 2, 5.95))

    fig.tight_layout(pad=0.2)
    fig.savefig(out_path, dpi=220, facecolor="white")
    plt.close(fig)


def draw_bce_icon(ax, kind: str, x: float, y: float, label: str):
    """Draw UML Actor / Boundary / Control / Entity lifeline header."""
    r = 0.24
    if kind == "actor":
        draw_stick_actor(ax, x, y + 0.05, label, scale=0.62, fontsize=8.0)
        return
    ax.add_patch(Circle((x, y + 0.24), r, facecolor=BLUE_FILL, edgecolor=BLUE_EDGE, linewidth=1.35, zorder=5))
    if kind == "boundary":
        ax.plot([x - r - 0.18, x - r], [y + 0.24, y + 0.24], color=BLUE_EDGE, lw=1.4, zorder=5)
        ax.plot([x - r - 0.18, x - r - 0.18], [y + 0.02, y + 0.46], color=BLUE_EDGE, lw=1.5, zorder=5)
    elif kind == "control":
        ax.annotate("", xy=(x - 0.08, y + 0.48), xytext=(x + 0.09, y + 0.48), arrowprops=dict(arrowstyle="->,head_width=0.18,head_length=0.2", color=BLUE_EDGE, lw=1.3), zorder=6)
    elif kind == "entity":
        ax.plot([x - r - 0.06, x + r + 0.06], [y - 0.01, y - 0.01], color=BLUE_EDGE, lw=1.6, zorder=5)
    ax.text(x, y - 0.18, label, ha="center", va="top", fontsize=8.0, fontweight="bold", color=TEXT_DARK, zorder=6)


def draw_seq_msg(ax, x1: float, x2: float, y: float, text: str, dashed: bool = False):
    style = "--" if dashed else "-"
    ax.annotate(
        "",
        xy=(x2, y),
        xytext=(x1, y),
        arrowprops=dict(arrowstyle="->,head_width=0.22,head_length=0.28", linestyle=style, color=LINE_DARK, lw=1.15),
        zorder=5,
    )
    ax.text((x1 + x2) / 2, y + 0.13, text, ha="center", va="bottom", fontsize=7.6, color=TEXT_DARK, bbox=dict(facecolor="white", edgecolor="none", pad=0.4, alpha=0.9), zorder=6)


def render_sequence_diagram(uc: dict, out_path: Path):
    """Render Visual-Paradigm-style UML BCE Sequence Diagram with alt fragment."""
    fig, ax = plt.subplots(figsize=(11.2, 6.0), dpi=220)
    ax.set_xlim(0, 14)
    ax.set_ylim(0, 7.6)
    ax.axis("off")

    xs = [1.45, 4.95, 8.85, 12.35]
    headers = [
        ("actor", uc["actor_short"]),
        ("boundary", uc["seq_boundary"]),
        ("control", uc["seq_control"]),
        ("entity", uc["seq_entity"]),
    ]

    top_y = 6.75
    bot_y = 0.38
    for x, (kind, label) in zip(xs, headers):
        draw_bce_icon(ax, kind, x, top_y, label)
        ax.plot([x, x], [top_y - 0.62, bot_y], color="#64748B", lw=1.1, linestyle=(0, (4, 3)), zorder=1)

    # Activation bars
    activations = [
        (xs[0], 0.65, 5.82),
        (xs[1], 4.45, 5.72),
        (xs[1], 2.55, 3.05),
        (xs[1], 1.15, 1.65),
        (xs[2], 1.25, 4.60),
        (xs[3], 3.85, 4.30),
    ]
    for lx, y0, y1 in activations:
        ax.add_patch(Rectangle((lx - 0.09, y0), 0.18, y1 - y0, facecolor="#8AD3F2", edgecolor=BLUE_EDGE, linewidth=1.0, zorder=3))

    # Main sequence messages
    draw_seq_msg(ax, xs[0] + 0.09, xs[1] - 0.09, 5.65, f"1: {uc['seq_open']}")
    draw_seq_msg(ax, xs[1] - 0.09, xs[0] + 0.09, 5.15, f"1.1: {uc['seq_show']}", dashed=True)
    draw_seq_msg(ax, xs[0] + 0.09, xs[1] - 0.09, 4.68, f"2: {uc['seq_input']}")
    draw_seq_msg(ax, xs[1] + 0.09, xs[2] - 0.09, 4.48, f"2.1: {uc['seq_call']}")
    draw_seq_msg(ax, xs[2] + 0.09, xs[3] - 0.09, 4.20, f"2.1.1: {uc['seq_db']}")
    draw_seq_msg(ax, xs[3] - 0.09, xs[2] + 0.09, 3.90, "2.1.2: Kết quả xử lý CSDL", dashed=True)

    # UML alt combined fragment
    alt_x, alt_y, alt_w, alt_h = 0.55, 0.72, 12.65, 2.75
    ax.add_patch(Rectangle((alt_x, alt_y), alt_w, alt_h, facecolor="none", edgecolor="#334155", linewidth=1.2, zorder=4))
    pent = Polygon([(alt_x, alt_y + alt_h), (alt_x + 0.85, alt_y + alt_h), (alt_x + 0.85, alt_y + alt_h - 0.28), (alt_x + 0.65, alt_y + alt_h - 0.42), (alt_x, alt_y + alt_h - 0.42)], facecolor="#E2E8F0", edgecolor="#334155", linewidth=1.0, zorder=5)
    ax.add_patch(pent)
    ax.text(alt_x + 0.36, alt_y + alt_h - 0.2, "alt", ha="center", va="center", fontsize=8.2, fontweight="bold", color=TEXT_DARK, zorder=6)

    # Upper alt: valid
    ax.text(xs[0] + 0.24, alt_y + alt_h - 0.26, f"[{uc['seq_ok_label']}]", ha="left", va="center", fontsize=8.0, fontweight="bold", color="#0F5132", zorder=6)
    draw_seq_msg(ax, xs[2] - 0.09, xs[1] + 0.09, 2.86, f"2.2: {uc['seq_ok']}", dashed=True)
    draw_seq_msg(ax, xs[1] - 0.09, xs[0] + 0.09, 2.55, "2.3: Hiển thị kết quả thành công", dashed=True)

    # Dashed divider between alt branches
    div_y = 2.08
    ax.plot([alt_x, alt_x + alt_w], [div_y, div_y], color="#334155", lw=1.0, linestyle="--", zorder=4)
    ax.text(xs[0] + 0.24, div_y - 0.24, f"[{uc['seq_err_label']}]", ha="left", va="center", fontsize=8.0, fontweight="bold", color="#991B1B", zorder=6)
    draw_seq_msg(ax, xs[2] - 0.09, xs[1] + 0.09, 1.50, f"2.4: {uc['seq_err']}", dashed=True)
    draw_seq_msg(ax, xs[1] - 0.09, xs[0] + 0.09, 1.18, "2.5: Hiển thị thông báo lỗi & giữ form", dashed=True)

    fig.tight_layout(pad=0.2)
    fig.savefig(out_path, dpi=220, facecolor="white")
    plt.close(fig)


# --- Word (.docx) helper utilities ---

def set_cell_shading(cell, fill_hex: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_pr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tc_mar.append(node)
    tc_pr.append(tc_mar)


def style_table_borders(table, repeat_header: bool = True):
    tbl_pr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="single" w:sz="6" w:space="0" w:color="334155"/>'
        '<w:left w:val="single" w:sz="6" w:space="0" w:color="334155"/>'
        '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="334155"/>'
        '<w:right w:val="single" w:sz="6" w:space="0" w:color="334155"/>'
        '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="64748B"/>'
        '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="64748B"/>'
        "</w:tblBorders>"
    )
    tbl_pr.append(borders)
    for idx, row in enumerate(table.rows):
        tr_pr = row._tr.get_or_add_trPr()
        tr_pr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        if repeat_header and idx == 0:
            tr_pr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))


def add_run_text(p, text: str, bold: bool = False, italic: bool = False, size: float = 12, color: RGBColor | None = None):
    r = p.add_run(text)
    r.font.name = "Times New Roman"
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    if color:
        r.font.color.rgb = color
    return r


def add_page_number(run):
    fld_begin = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="begin"/>')
    instr = parse_xml(f'<w:instrText {nsdecls("w")} xml:space="preserve"> PAGE </w:instrText>')
    fld_sep = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="separate"/>')
    fld_end = parse_xml(f'<w:fldChar {nsdecls("w")} w:fldCharType="end"/>')
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(fld_end)


def build_word_document():
    doc = Document()
    for sec in doc.sections:
        sec.top_margin = Cm(2.0)
        sec.bottom_margin = Cm(2.0)
        sec.left_margin = Cm(2.2)
        sec.right_margin = Cm(2.0)
        sec.different_first_page_header_footer = True
        footer = sec.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.LEFT
        add_run_text(fp, "Tài liệu đặc tả yêu cầu ứng dụng MODEVA – V1.0\t\tTrang ", italic=True, size=10.5, color=RGBColor(71, 85, 105))
        r_pg = add_run_text(fp, "", italic=True, size=10.5, color=RGBColor(71, 85, 105))
        add_page_number(r_pg)

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12.5)
    for lvl, sz in ((1, 15), (2, 13.5), (3, 12.5)):
        st = doc.styles[f"Heading {lvl}"]
        st.font.name = "Times New Roman"
        st.font.size = Pt(sz)
        st.font.bold = True
        st.font.color.rgb = RGBColor(15, 23, 42)

    # --- Cover page ---
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(24)
    add_run_text(p, "TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)\n", bold=True, size=20, color=RGBColor(15, 23, 42))
    add_run_text(p, "SOFTWARE REQUIREMENTS SPECIFICATION – V1.0\n\n", bold=True, size=14, color=RGBColor(51, 65, 85))

    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_before = Pt(24)
    add_run_text(p2, "ĐỀ TÀI:\n", bold=True, size=13)
    add_run_text(p2, "HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ & QUẢN LÝ BÁN HÀNG THỜI TRANG MODEVA\n", bold=True, size=17, color=RGBColor(27, 94, 122))
    add_run_text(p2, "(MODEVA Fashion & Everyday — Web App Next.js, MongoDB Atlas, Render Live)", italic=True, size=12)

    meta_tbl = doc.add_table(rows=6, cols=2)
    meta_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    style_table_borders(meta_tbl, repeat_header=False)
    meta_rows = [
        ("Tên hệ thống", "MODEVA — Hệ thống Thương mại Điện tử & Quản lý Bán hàng Thời trang"),
        ("Phiên bản / Ngày lập", "V1.0 — 30/12/2026 (đồng bộ theo bản triển khai thực tế commit 7039639)"),
        ("Địa chỉ triển khai live", "https://modeva-demo.onrender.com"),
        ("Kho mã nguồn GitHub", "https://github.com/conghung1234/modeva-fashion-commerce"),
        ("Phạm vi đặc tả", "20 Use Case cốt lõi (bao phủ 31/31 Core FR), 20 Sơ đồ Activity, 20 Sơ đồ Sequence, 1 Sơ đồ Use Case tổng quát"),
        ("Công nghệ triển khai", "Next.js 16 (TypeScript), MongoDB Atlas (25 collections, transaction), Argon2id, Docker, Playwright, GitHub Actions CI"),
    ]
    for i, (k, v) in enumerate(meta_rows):
        c0, c1 = meta_tbl.rows[i].cells
        c0.width, c1.width = Cm(5.2), Cm(11.4)
        set_cell_shading(c0, "F1F5F9")
        set_cell_margins(c0); set_cell_margins(c1)
        add_run_text(c0.paragraphs[0], k, bold=True, size=11.5)
        add_run_text(c1.paragraphs[0], v, size=11.5)

    doc.add_page_break()

    # --- Section 1 ---
    doc.add_heading("1. GIỚI THIỆU CHUNG", level=1)
    doc.add_heading("1.1 Mục đích", level=2)
    p = doc.add_paragraph()
    add_run_text(
        p,
        "Tài liệu này đặc tả chi tiết các yêu cầu chức năng và phi chức năng của hệ thống Thương mại Điện tử & Quản lý Bán hàng Thời trang MODEVA theo chuẩn biểu mẫu đồ án Phát triển Ứng dụng (Use Case, bảng đặc tả luồng sự kiện chính/thay thế, sơ đồ Activity phân làn và sơ đồ Sequence BCE). Tài liệu phản ánh chính xác toàn bộ nghiệp vụ cốt lõi đã được xây dựng, kiểm thử tự động (unit, MongoDB integration, Playwright E2E, Docker HTTPS smoke) và triển khai thực tế trên Render.",
        size=12,
    )

    doc.add_heading("1.2 Phạm vi", level=2)
    p = doc.add_paragraph()
    add_run_text(
        p,
        "Hệ thống MODEVA phục vụ đồng thời kênh mua sắm trực tuyến và quản lý bán hàng tại cửa hàng/Social trên cùng một nguồn dữ liệu SKU & tồn kho hợp nhất (172 sản phẩm thời trang đang mở bán, chuẩn 5 size S–M–L–XL–XXL với 1.650 biến thể SKU, bảng số đo theo 4 nhóm trang phục và nền ảnh kiến trúc đá vôi Địa Trung Hải). Hệ thống gồm 4 phân hệ chính: (1) Xác thực, rào đăng nhập toàn trang & Tài khoản; (2) Khám phá sản phẩm, Giỏ hàng, Báo giá & Đặt hàng (COD/MoMo); (3) Bán hàng POS/Social, Thực thi giao hàng, Đối chiếu tiền & Hậu mãi (Hủy/Trả/Hoàn/Phản ánh); (4) Quản trị danh mục, Nhập kho, Kiểm kê, Phân quyền RBAC 5 vai trò & 10 Báo cáo vận hành.",
        size=12,
    )

    doc.add_heading("1.3 Các định nghĩa, thuật ngữ, từ viết tắt", level=2)
    terms = [
        ("SKU", "Stock Keeping Unit — Mã biến thể thực bán duy nhất theo từng tổ hợp (Sản phẩm, Màu sắc, Size S–XXL)."),
        ("Q / R / A / H / I", "Ký hiệu tồn kho chuẩn: Q (tồn đủ điều kiện còn tại shop), R (đã giữ chỗ cho đơn), A = Q − R (sẵn bán), H (cách ly/chờ kiểm định), I (đang nhập về)."),
        ("RBAC", "Role-Based Access Control — Phân quyền theo 5 vai trò đã xác thực (Admin, Store Manager, Sales Staff, Warehouse Staff, Customer) + Guest."),
        ("Snapshot", "Bản chụp bất biến giá bán, khuyến mãi, SKU và địa chỉ giao tại thời điểm khách xác nhận đặt hàng; thay đổi danh mục sau đó không làm biến đổi đơn cũ."),
        ("Idempotency-Key / If-Match", "Cơ chế chống ghi trùng khi gửi lại yêu cầu và kiểm soát tranh chấp đồng thời theo phiên bản (Optimistic Concurrency Control)."),
        ("COD / MoMo", "Thanh toán tiền mặt khi nhận hàng (COD) và thanh toán trực tuyến qua mã QR MoMo (chế độ thử nghiệm/đối chiếu thủ công, không thu tiền thật)."),
    ]
    t_tbl = doc.add_table(rows=len(terms) + 1, cols=2)
    style_table_borders(t_tbl)
    for j, hdr in enumerate(["Thuật ngữ / Viết tắt", "Giải thích"]):
        cell = t_tbl.rows[0].cells[j]
        set_cell_shading(cell, "E2E8F0"); set_cell_margins(cell)
        add_run_text(cell.paragraphs[0], hdr, bold=True, size=11)
    for i, (k, v) in enumerate(terms, 1):
        c0, c1 = t_tbl.rows[i].cells
        c0.width, c1.width = Cm(4.8), Cm(11.8)
        set_cell_margins(c0); set_cell_margins(c1)
        add_run_text(c0.paragraphs[0], k, bold=True, size=11)
        add_run_text(c1.paragraphs[0], v, size=11)

    doc.add_heading("1.4 Tài liệu tham khảo", level=2)
    for ref in [
        "1. Biểu mẫu đặc tả yêu cầu chuẩn môn Phát triển ứng dụng (N08_3_ApplicationDevelopment_SRS.docx).",
        "2. Bộ tài liệu phân tích MODEVA: BRD.md, SRS.md (DOC-SPEC-004), FRD.md, ROLE_PERMISSION_MATRIX.md, DATA_DICTIONARY.md, RTM.md.",
        "3. Đặc tả kiến trúc & dữ liệu MongoDB: SYSTEM_ARCHITECTURE.md, mongo-data-model.json (25 collections), openapi.yaml.",
        "4. Hướng dẫn kiểm soát đăng nhập & danh mục hiện hành: GATED_SHOPPING_GUIDE.md, EDITORIAL_CATALOGUE.md, PROGRESS.md.",
    ]:
        p = doc.add_paragraph(style="List Bullet")
        add_run_text(p, ref, size=11.5)

    # --- Section 2 ---
    doc.add_page_break()
    doc.add_heading("2. MÔ TẢ TỔNG QUAN ỨNG DỤNG", level=1)
    doc.add_heading("2.1 Mô hình Use case", level=2)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.add_run().add_picture(str(DIAG_DIR / "uc-overview.png"), width=Cm(16.6))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_run_text(cap, "Hình 2.1: Sơ đồ Use Case tổng quát hệ thống MODEVA (20 Use Case cốt lõi — 6 tác nhân)", italic=True, size=10.5)

    doc.add_heading("2.2 Danh sách các tác nhân và mô tả", level=2)
    a_tbl = doc.add_table(rows=len(ACTORS) + 1, cols=3)
    style_table_borders(a_tbl)
    for j, (hdr, w) in enumerate(zip(["Tác nhân", "Mô tả tác nhân", "Ghi chú"], [Cm(3.8), Cm(9.2), Cm(3.6)])):
        cell = a_tbl.rows[0].cells[j]
        cell.width = w
        set_cell_shading(cell, "E2E8F0"); set_cell_margins(cell)
        add_run_text(cell.paragraphs[0], hdr, bold=True, size=11)
    for i, (name, desc, note) in enumerate(ACTORS, 1):
        for j, (val, w) in enumerate(zip([name, desc, note], [Cm(3.8), Cm(9.2), Cm(3.6)])):
            cell = a_tbl.rows[i].cells[j]
            cell.width = w
            set_cell_margins(cell)
            add_run_text(cell.paragraphs[0], val, bold=(j == 0), size=10.5)

    doc.add_heading("2.3 Danh sách Use case và mô tả", level=2)
    u_tbl = doc.add_table(rows=len(USE_CASES) + 1, cols=5)
    style_table_borders(u_tbl)
    widths = [Cm(1.8), Cm(3.6), Cm(6.2), Cm(2.8), Cm(2.2)]
    for j, (hdr, w) in enumerate(zip(["ID", "Tên Use case", "Mô tả ngắn gọn Use case", "Chức năng", "Ghi chú (FR)"], widths)):
        cell = u_tbl.rows[0].cells[j]
        cell.width = w
        set_cell_shading(cell, "E2E8F0"); set_cell_margins(cell)
        add_run_text(cell.paragraphs[0], hdr, bold=True, size=10.5)
    for i, uc in enumerate(USE_CASES, 1):
        vals = [uc["id"], uc["name"], uc["short_desc"], uc["module"], uc["fr"]]
        for j, (val, w) in enumerate(zip(vals, widths)):
            cell = u_tbl.rows[i].cells[j]
            cell.width = w
            set_cell_margins(cell)
            add_run_text(cell.paragraphs[0], val, bold=(j == 0), size=10)

    doc.add_heading("2.4 Các điều kiện phụ thuộc", level=2)
    for dep in [
        "Kết nối cơ sở dữ liệu MongoDB Replica Set / Atlas (hỗ trợ multi-document ACID transaction với readConcern=snapshot, writeConcern=majority).",
        "Trình duyệt hỗ trợ Cookie HttpOnly/SameSite=Lax và JavaScript cho tương tác giao diện Responsive (320px–1920px).",
        "Tất cả giao dịch thanh toán MoMo/COD và bàn giao vận chuyển chạy trên cơ chế đối chiếu chứng từ/sandbox mô phỏng phục vụ học tập, không phát sinh thu tiền thật.",
        "Biến môi trường cấu hình bảo mật (MONGODB_URI, SESSION_PASSWORD, APP_ORIGIN) được cấp riêng tại máy chủ runtime (Render/Docker), không lưu trong mã nguồn.",
    ]:
        p = doc.add_paragraph(style="List Bullet")
        add_run_text(p, dep, size=11.5)

    # --- Section 3: 20 Use Cases with exact template table + Activity + Sequence ---
    doc.add_page_break()
    doc.add_heading("3. ĐẶC TẢ CÁC YÊU CẦU CHỨC NĂNG (FUNCTIONAL)", level=1)

    for idx, uc in enumerate(USE_CASES, 1):
        if idx > 1:
            doc.add_page_break()
        doc.add_heading(f"3.{idx} {uc['id']}_{uc['name']}", level=2)
        doc.add_heading(f"3.{idx}.1 Mô tả use case {uc['id']}", level=3)

        # Build exact template table: 6 merged header rows + Main Flow + Alt Flow
        total_rows = 6 + 2 + len(uc["main_flow"]) + 1 + len(uc["alt_flow"])
        tbl = doc.add_table(rows=total_rows, cols=2)
        style_table_borders(tbl, repeat_header=False)

        def fill_merged(row_idx: int, label: str, value: str, center: bool = False, shade: str | None = None):
            c0, c1 = tbl.rows[row_idx].cells
            merged = c0.merge(c1)
            set_cell_margins(merged)
            if shade:
                set_cell_shading(merged, shade)
            p = merged.paragraphs[0]
            if center:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                add_run_text(p, label, bold=True, size=11)
            else:
                add_run_text(p, label, bold=True, size=11)
                if value:
                    add_run_text(p, " " + value, size=11)

        fill_merged(0, "Tên usecase:", f"{uc['id']}_{uc['name']}")
        fill_merged(1, "Mục đích:", uc["purpose"])
        fill_merged(2, "Mô tả:", uc["desc"])
        fill_merged(3, "Tác nhân:", uc["actor"])
        fill_merged(4, "Điều kiện trước:", uc["pre"])
        fill_merged(5, "Điều kiện sau:", uc["post"])
        fill_merged(6, "Luồng sự kiện chính", "", center=True, shade="E2E8F0")

        # Column headers for Actor | System
        for j, title in enumerate(["Tác nhân", "Hệ thống"]):
            cell = tbl.rows[7].cells[j]
            cell.width = Cm(8.3)
            set_cell_shading(cell, "F8FAFC"); set_cell_margins(cell)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            add_run_text(p, title, bold=True, size=11)

        r = 8
        for a_no, a_txt, s_no, s_txt in uc["main_flow"]:
            c0, c1 = tbl.rows[r].cells
            c0.width = c1.width = Cm(8.3)
            set_cell_margins(c0); set_cell_margins(c1)
            if a_txt:
                add_run_text(c0.paragraphs[0], f"{a_no}. {a_txt}", size=10.5)
            if s_txt:
                add_run_text(c1.paragraphs[0], f"{s_no}. {s_txt}", size=10.5)
            r += 1

        fill_merged(r, "Luồng sự kiện thay thế", "", center=True, shade="E2E8F0")
        r += 1
        for a_no, a_txt, s_no, s_txt in uc["alt_flow"]:
            c0, c1 = tbl.rows[r].cells
            c0.width = c1.width = Cm(8.3)
            set_cell_margins(c0); set_cell_margins(c1)
            if a_txt:
                add_run_text(c0.paragraphs[0], f"{a_no} {a_txt}", size=10.5)
            if s_txt:
                add_run_text(c1.paragraphs[0], f"{s_no} {s_txt}", size=10.5)
            r += 1

        # Diagrams section
        doc.add_heading(f"3.{idx}.2 Biểu đồ", level=3)
        pa = doc.add_paragraph()
        pa.paragraph_format.keep_with_next = True
        add_run_text(pa, "Sơ đồ activity", bold=True, size=11.5)
        pa_img = doc.add_paragraph()
        pa_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pa_img.add_run().add_picture(str(DIAG_DIR / f"{uc['id'].lower()}-activity.png"), width=Cm(16.2))

        ps = doc.add_paragraph()
        ps.paragraph_format.keep_with_next = True
        add_run_text(ps, "Sơ đồ sequence", bold=True, size=11.5)
        ps_img = doc.add_paragraph()
        ps_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
        ps_img.add_run().add_picture(str(DIAG_DIR / f"{uc['id'].lower()}-sequence.png"), width=Cm(16.2))

    # --- Section 4: FR & NFR Implementation Traceability ---
    doc.add_page_break()
    doc.add_heading("4. ĐỐI CHIẾU TIẾN ĐỘ XÂY DỰNG NGHIỆP VỤ (41 FR & 15 NFR)", level=1)
    p = doc.add_paragraph()
    add_run_text(
        p,
        "Tính đến ngày 30/12/2026 (commit 7039639, CI GitHub Actions Passed 100%, Render Live tại https://modeva-demo.onrender.com), hệ thống MODEVA đã xây dựng hoàn chỉnh 31/31 yêu cầu chức năng Core (100% Core MVP). 10 yêu cầu còn lại (FR-021, FR-033..FR-041) thuộc phân kỳ mở rộng sau Core (After-Core / Conditional) đúng theo tài liệu MVP_SCOPE.md.",
        size=11.5,
    )
    fr_tbl = doc.add_table(rows=len(FR_STATUS) + 1, cols=5)
    style_table_borders(fr_tbl)
    fw = [Cm(1.8), Cm(5.4), Cm(2.1), Cm(2.8), Cm(4.5)]
    for j, (hdr, w) in enumerate(zip(["Mã FR", "Nội dung nghiệp vụ", "Phân kỳ", "Trạng thái", "Route / Module / UC"], fw)):
        cell = fr_tbl.rows[0].cells[j]
        cell.width = w
        set_cell_shading(cell, "E2E8F0"); set_cell_margins(cell)
        add_run_text(cell.paragraphs[0], hdr, bold=True, size=10)
    for i, row in enumerate(FR_STATUS, 1):
        for j, (val, w) in enumerate(zip(row, fw)):
            cell = fr_tbl.rows[i].cells[j]
            cell.width = w
            set_cell_margins(cell)
            add_run_text(cell.paragraphs[0], val, bold=(j == 0), size=9.5)

    doc.save(str(WORD_OUT))
    print(f"WORD_SAVED: {WORD_OUT} ({WORD_OUT.stat().st_size // 1024} KB)")


def build_markdown_companion():
    lines = [
        "# MODEVA — Đặc tả Yêu cầu Ứng dụng theo chuẩn Use Case, Activity & Sequence (V1.0)",
        "",
        "| Thuộc tính | Giá trị |",
        "|---|---|",
        "| Document ID | DOC-SPEC-350 |",
        "| Phiên bản / Ngày | 1.0 / 2026-12-30 |",
        "| Biểu mẫu tham chiếu | N08_3_ApplicationDevelopment_SRS.docx (Use Case, Activity, Sequence) |",
        "| Bản Word (.docx) | `exports/word/MODEVA_ApplicationDevelopment_SRS.docx` |",
        "| Website triển khai | https://modeva-demo.onrender.com |",
        "| Trạng thái kiểm chứng | 31/31 Core FR đã xây dựng; CI GitHub Actions `52741849684` (`7039639`) Passed 100% |",
        "",
        "## 1. Giới thiệu chung",
        "",
        "Tài liệu này trình bày đầy đủ **20 Use Case cốt lõi**, **1 sơ đồ Use Case tổng quát**, **20 sơ đồ Activity (2 làn Tác nhân | Hệ thống)** và **20 sơ đồ Sequence chuẩn BCE** cho toàn bộ các nghiệp vụ đã triển khai thực tế trên hệ thống thời trang **MODEVA** (Next.js 16, TypeScript, MongoDB Atlas 25 collections, Argon2id, Render Docker). Xem thêm bản phân tích yêu cầu lịch sử tại [SRS gốc](SRS.md) và [FRD](FRD.md).",
        "",
        "## 2. Mô tả tổng quan ứng dụng",
        "",
        "### 2.1 Mô hình Use Case tổng quát",
        "",
        "![Sơ đồ Use Case tổng quát MODEVA](srs-diagrams/uc-overview.png)",
        "",
        "### 2.2 Danh sách tác nhân",
        "",
        "| Tác nhân | Mô tả tác nhân | Ghi chú |",
        "|---|---|---|",
    ]
    for name, desc, note in ACTORS:
        lines.append(f"| **{name}** | {desc} | {note} |")

    lines += [
        "",
        "### 2.3 Danh sách 20 Use Case cốt lõi",
        "",
        "| ID | Tên Use Case | Mô tả ngắn gọn | Phân hệ | Mã FR |",
        "|---|---|---|---|---|",
    ]
    for uc in USE_CASES:
        lines.append(f"| {uc['id']} | {uc['name']} | {uc['short_desc']} | {uc['module']} | {uc['fr']} |")

    lines += ["", "## 3. Đặc tả chi tiết 20 Use Case (Bảng mô tả, Activity & Sequence)", ""]
    for idx, uc in enumerate(USE_CASES, 1):
        uid = uc["id"]
        lines += [
            f"### 3.{idx} {uid}_{uc['name']}",
            "",
            f"#### 3.{idx}.1 Mô tả use case {uid}",
            "",
            f"- **Tên usecase:** {uid}_{uc['name']}",
            f"- **Mục đích:** {uc['purpose']}",
            f"- **Mô tả:** {uc['desc']}",
            f"- **Tác nhân:** {uc['actor']}",
            f"- **Điều kiện trước:** {uc['pre']}",
            f"- **Điều kiện sau:** {uc['post']}",
            "",
            "**Luồng sự kiện chính:**",
            "",
            "| Tác nhân | Hệ thống |",
            "|---|---|",
        ]
        for a_no, a_txt, s_no, s_txt in uc["main_flow"]:
            left = f"{a_no}. {a_txt}" if a_txt else ""
            right = f"{s_no}. {s_txt}" if s_txt else ""
            lines.append(f"| {left} | {right} |")
        lines += ["", "**Luồng sự kiện thay thế:**", "", "| Tác nhân | Hệ thống |", "|---|---|"]
        for a_no, a_txt, s_no, s_txt in uc["alt_flow"]:
            left = f"{a_no} {a_txt}" if a_txt else ""
            right = f"{s_no} {s_txt}" if s_txt else ""
            lines.append(f"| {left} | {right} |")
        lines += [
            "",
            f"#### 3.{idx}.2 Biểu đồ",
            "",
            f"**Sơ đồ Activity ({uid}):**",
            "",
            f"![Sơ đồ Activity {uid}](srs-diagrams/{uid.lower()}-activity.png)",
            "",
            f"**Sơ đồ Sequence ({uid}):**",
            "",
            f"![Sơ đồ Sequence {uid}](srs-diagrams/{uid.lower()}-sequence.png)",
            "",
        ]

    lines += [
        "## 4. Đối chiếu trạng thái xây dựng 41 FR theo SRS",
        "",
        "| Mã FR | Nội dung nghiệp vụ | Phân kỳ | Trạng thái | Route / Module / UC |",
        "|---|---|---|---|---|",
    ]
    for row in FR_STATUS:
        lines.append(f"| {row[0]} | {row[1]} | {row[2]} | {row[3]} | {row[4]} |")

    MD_OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"MD_SAVED: {MD_OUT} ({MD_OUT.stat().st_size // 1024} KB)")


def main():
    render_use_case_overview(DIAG_DIR / "uc-overview.png")
    for uc in USE_CASES:
        uid = uc["id"].lower()
        render_activity_diagram(uc, DIAG_DIR / f"{uid}-activity.png")
        render_sequence_diagram(uc, DIAG_DIR / f"{uid}-sequence.png")
    print(f"DIAGRAMS_SAVED: {len(list(DIAG_DIR.glob('*.png')))} PNGs in {DIAG_DIR}")
    build_word_document()
    build_markdown_companion()


if __name__ == "__main__":
    main()
