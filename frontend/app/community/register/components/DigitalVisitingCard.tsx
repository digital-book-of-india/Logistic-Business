'use client';

import React, { forwardRef } from 'react';

export interface DigitalVisitingCardProps {
    businessName: string;
    category?: string;
    description?: string;
    phone?: string;
    whatsappNumber?: string;
    secondaryPhone?: string;
    email?: string;
    website?: string;
    address?: string;
    gstNumber?: string;
    photoSrc?: string | null;
    qrDataUrl?: string | null;
}

// ── New official template (backend/assets/"new visiting.jpeg") ────────────────
// The template is a flat 1536×1024 design (logo, tagline, skyline, contact-row
// icons/labels and the QR frame are all baked into the image). We only overlay
// the dynamic bits — profile photo, business name, the four contact values and
// the QR code — positioned to match the template's artwork.
const TEMPLATE_SRC = '/assets/visiting-card-template.jpg';
const CARD_W = 780;
const CARD_H = 520; // 780 * (1024 / 1536) — keeps the template's exact aspect ratio

// html2canvas (used to email/download the card) does not reliably honor
// -webkit-line-clamp, so long values are hard-truncated in JS instead of
// relying on CSS clamping — this keeps the card looking right both live
// and in the captured PNG.
const truncate = (str: string, max: number) =>
    str.length > max ? `${str.slice(0, max - 1).trimEnd()}…` : str;

const DigitalVisitingCard = forwardRef<HTMLDivElement, DigitalVisitingCardProps>(
    ({
        businessName,
        category,
        phone,
        whatsappNumber,
        email,
        address,
        photoSrc,
        qrDataUrl,
    }, ref) => {
        return (
            <div
                ref={ref}
                style={{
                    position: 'relative',
                    width: `${CARD_W}px`,
                    height: `${CARD_H}px`,
                    backgroundImage: `url(${TEMPLATE_SRC})`,
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
                    overflow: 'hidden',
                }}
            >
                {/* Profile photo — fills the ringed circle top-left */}
                {photoSrc && (
                    <div style={{
                        position: 'absolute',
                        left: '110px',
                        top: '57px',
                        width: '115px',
                        height: '115px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                    }}>
                        <img
                            src={photoSrc}
                            alt="Profile"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </div>
                )}

                {/* Business name + category — between the photo ring (bottom ~178px) and the
                    Verified badge (top ~225px), measured from the template artwork. Values are
                    pre-truncated in JS (not CSS line-clamp) since html2canvas — used to email/
                    download the card — doesn't reliably honor -webkit-line-clamp. */}
                <div style={{
                    position: 'absolute',
                    left: '168px', // horizontal center of the photo ring — kept true-centered via translateX below
                    top: '181px',
                    width: '260px',
                    transform: 'translateX(-50%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                }}>
                    <div style={{
                        color: '#ffffff',
                        fontSize: '11px',
                        fontWeight: 800,
                        lineHeight: 1.2,
                    }}>
                        {truncate(businessName, 40)}
                    </div>
                    {category && (
                        <div style={{
                            color: 'rgba(255,255,255,0.65)',
                            fontSize: '8px',
                            fontWeight: 600,
                            marginTop: '2px',
                            lineHeight: 1,
                        }}>
                            {truncate(category, 30)}
                        </div>
                    )}
                </div>

                {/* Contact/WhatsApp/Email values — each sits in a fixed-height box between the
                    label baked into the template and the row divider (measured from the
                    artwork), vertically centered with flex. html2canvas (used to email/
                    download the card) renders text using line-height/leading unreliably, so
                    centering is done via layout (flex) instead of line-height math. */}
                {phone && (
                    <div style={{
                        position: 'absolute', left: '438px', top: '185px', width: '299px', height: '24px',
                        display: 'flex', alignItems: 'center',
                        fontSize: '12.5px', fontWeight: 700, color: '#1e293b',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                        +91 {phone}
                    </div>
                )}

                {/* WhatsApp value */}
                {whatsappNumber && (
                    <div style={{
                        position: 'absolute', left: '438px', top: '246px', width: '299px', height: '27px',
                        display: 'flex', alignItems: 'center',
                        fontSize: '12.5px', fontWeight: 700, color: '#1e293b',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                        +91 {whatsappNumber}
                    </div>
                )}

                {/* Email value */}
                {email && (
                    <div style={{
                        position: 'absolute', left: '438px', top: '310px', width: '299px', height: '28px',
                        display: 'flex', alignItems: 'center',
                        fontSize: '12.5px', fontWeight: 700, color: '#1e293b',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                        {email}
                    </div>
                )}

                {/* Address value — capped to ~3 lines by character count (not CSS clamp; see truncate()) */}
                {address && (
                    <div style={{
                        position: 'absolute', left: '438px', top: '378px', width: '185px',
                        fontSize: '10.5px', fontWeight: 600, color: '#1e293b', lineHeight: 1.25,
                    }}>
                        {truncate(address, 85)}
                    </div>
                )}

                {/* QR code — inside the dashed "QR Verification Area" frame (box measured
                    from the template: x 643-730px, y 376-468px in card coordinates) */}
                {qrDataUrl && (
                    <div style={{
                        position: 'absolute',
                        left: '643px',
                        top: '376px',
                        width: '87px',
                        height: '92px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <img src={qrDataUrl} alt="QR" style={{ width: '76px', height: '76px', display: 'block' }} />
                    </div>
                )}
            </div>
        );
    }
);

DigitalVisitingCard.displayName = 'DigitalVisitingCard';
export default DigitalVisitingCard;
