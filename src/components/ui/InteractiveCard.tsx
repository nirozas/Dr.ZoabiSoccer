import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Draggable, ScrollTrigger } from 'gsap/all';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSiteContent } from '@/context/SiteContentContext';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { InlinePopoverEditor } from '@/components/admin/inline/InlineItemControls';
import { ImageField } from '@/components/admin/editors/FieldHelpers';
import './interactive-card.css';

// Register plugins
gsap.registerPlugin(Draggable, ScrollTrigger);
// DrawSVGPlugin is removed to avoid build errors if not available (Club GreenSock)
// We will rely on CSS fallback or standard attributes


// Since we cannot legally use paid plugins without license, 
// and DrawSVG is Club GreenSock, we will implement the logic 
// but comment out the specific plugin registration if it fails, or rely on CSS fallback.

export const InteractiveCard = () => {
    const rootRef = useRef<HTMLDivElement>(null);
    const { content, updateSection } = useSiteContent();
    const { editMode } = useAdminAuth();
    const card = content.coachCard;

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        // Scope GSAP to this component
        const ctx = gsap.context(() => {
            const CARD = root.querySelector('.card') as HTMLElement;
            const MINIMAP = root.querySelector('.minimap') as HTMLElement;

            // Configuration State
            const config = {
                theme: 'dark',
                explode: false,
                animate: true,
                pointer: { x: 0, y: 0 },
            };

            const SCENE = root.querySelector('.scene') as HTMLElement;

            const syncLight = ({ x, y }: { x: number; y: number }) => {
                // For syncLight we can use the simple bounds or just skip, 
                // but let's try to keep it close to original if possible. 
                // Original used window coords for light.
                const bounds = config.explode
                    ? MINIMAP.getBoundingClientRect()
                    : CARD.getBoundingClientRect();

                const light = root.querySelector('fePointLight');
                if (light) {
                    light.setAttribute('x', Math.floor(x - bounds.x).toString());
                    light.setAttribute('y', Math.floor(y - bounds.y).toString());
                }
            };

            const UPDATE = ({ x, y }: { x: number; y: number }) => {
                // Robust bounds calculation to avoid Jitter from Transform
                let boundsX, boundsY, boundsW, boundsH;

                if (config.explode) {
                    const rect = MINIMAP.getBoundingClientRect();
                    boundsX = rect.x;
                    boundsY = rect.y;
                    boundsW = rect.width;
                    boundsH = rect.height;
                } else {
                    // Assume Card is centered in Scene
                    const sceneRect = SCENE.getBoundingClientRect();
                    boundsW = CARD.offsetWidth;
                    boundsH = CARD.offsetHeight;
                    boundsX = sceneRect.left + (sceneRect.width - boundsW) / 2;
                    boundsY = sceneRect.top + (sceneRect.height - boundsH) / 2;
                }

                const posX = x - boundsX;
                const posY = y - boundsY;
                const ratioX = posX / boundsW - 0.5;
                const ratioY = posY / boundsH - 0.5;

                // Clamp to -1 to 1
                const pointerX = gsap.utils.clamp(-1, 1, ratioX * 2).toFixed(2);
                const pointerY = gsap.utils.clamp(-1, 1, ratioY * 2).toFixed(2);

                gsap.set(CARD, {
                    '--pointer-x': pointerX,
                    '--pointer-y': pointerY,
                });

                const statsX = root.querySelector('.minimap span:first-of-type');
                const statsY = root.querySelector('.minimap span:last-of-type');
                if (statsX) statsX.innerHTML = `x: ${pointerX}`;
                if (statsY) statsY.innerHTML = `y: ${pointerY}`;

                syncLight({ x, y });
            };

            // Initial Sync
            const rect = CARD.getBoundingClientRect();
            syncLight({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });

            const handlePointerMove = (e: PointerEvent) => {
                UPDATE({ x: e.clientX, y: e.clientY });
            };
            window.addEventListener('pointermove', handlePointerMove);

            // FLIPPER LOGIC
            const flipper = CARD.querySelector('button');
            if (flipper) {
                flipper.addEventListener('click', () => {
                    if (CARD.dataset.active === 'false' || root.dataset.explode === 'true') return;
                    flipper.ariaPressed = flipper.matches('[aria-pressed="false"]') ? "true" : "false";
                });
            }

            // INITIAL ANIMATION TIMELINE
            // Reset props
            // Note: DrawSVG is not available in standard package. We will animate 'strokeDashoffset' instead if possible
            // or just opacity for signatures.

            gsap.set('.glare', { xPercent: 100 });
            gsap.set(['.sticker', '.card h3', '.card__front img', '.watermark', '.arrow'], { opacity: 0 });

            // Use standard CSS drawing for paths if DrawSVG is missing
            const paths = root.querySelectorAll('.sig, .ear, .eye, .nose');
            paths.forEach((path) => {
                const length = (path as SVGPathElement).getTotalLength();
                (path as HTMLElement).style.strokeDasharray = length.toString();
                (path as HTMLElement).style.strokeDashoffset = length.toString();
            });

            const activate = () => {
                CARD.dataset.active = 'true';
                gsap.set(
                    [CARD, '.watermark', '.card__front img', '.sticker', '.card h3', '.arrow'],
                    { clearProps: 'all' }
                );
                gsap.set(CARD, { display: 'block' });
            };

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: root,
                    start: "top 80%",
                    toggleActions: "play none none reverse",
                },
                delay: 0.5,
                onComplete: () => {
                    const glare = root.querySelector('.glare');
                    if (glare) glare.remove();
                    activate();
                }
            });

            tl.to('.glare', {
                delay: 0.25,
                xPercent: -100,
                duration: 0.65,
                ease: 'power2.inOut',
            })
                .to('.watermark', { opacity: 1, duration: 0.5 }, '<50%')
                .to('.card__front img', { opacity: 1, duration: 0.5 }, '<')
                .to('.sticker', { opacity: 1, duration: 0.5 })
                .to('.card h3', { opacity: 1 });

            // Simulate DrawSVG
            tl.to(paths, {
                strokeDashoffset: 0,
                duration: 1,
                ease: 'power2.in',
                stagger: 0.1
            });

            tl.to(['.signature .eye', '.nose'], {
                fill: 'hsl(45 20% 60%)',
                duration: 0.2,
            })
                .to('.arrow', { opacity: 0.8 });

            // Cleanup
            return () => {
                window.removeEventListener('pointermove', handlePointerMove);
            };

        }, root);

    }, []);

    return (
        <div className="interactive-card-root relative" ref={rootRef} data-explode="false">
            {editMode && (
                <div className="absolute top-2 right-2 z-50">
                    <InlinePopoverEditor title="Edit 3D Coach Card" triggerLabel="Edit Card">
                        {(close) => (
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Card Name</Label>
                                        <Input
                                            value={card.frontName}
                                            onChange={(e) => updateSection('coachCard', { ...card, frontName: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Card Role</Label>
                                        <Input
                                            value={card.frontRole}
                                            onChange={(e) => updateSection('coachCard', { ...card, frontRole: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Footer Text</Label>
                                        <Input
                                            value={card.footerText}
                                            onChange={(e) => updateSection('coachCard', { ...card, footerText: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Hint Label</Label>
                                        <Input
                                            value={card.hintText}
                                            onChange={(e) => updateSection('coachCard', { ...card, hintText: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <ImageField
                                    label="Card Background Portrait"
                                    value={card.frontImage}
                                    maxDimension={1000}
                                    onChange={(frontImage) => updateSection('coachCard', { ...card, frontImage })}
                                />
                                <ImageField
                                    label="Foreground Cutout (Transparent)"
                                    value={card.cutoutImage}
                                    maxDimension={1000}
                                    onChange={(cutoutImage) => updateSection('coachCard', { ...card, cutoutImage })}
                                />
                                <Button type="button" size="sm" className="w-full" onClick={close}>Done</Button>
                            </div>
                        )}
                    </InlinePopoverEditor>
                </div>
            )}
            <div className="minimap">
                <div className="minimap__stats">
                    <span>x: 0</span>
                    <span>y: 0</span>
                </div>
            </div>
            <div className="scene">
                <span className="arrow arrow--debug">
                    <span>{card.hintText}</span>
                    <svg viewBox="0 0 122 97" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M116.102 0.0996005C114.952 0.334095 112.7 1.53002 111.433 2.53834C110.869 2.98388 109.368 4.15635 108.077 5.11778C103.455 8.6352 102.61 9.40903 102.187 10.4877C101.39 12.5982 102.798 14.5914 105.097 14.5914C106.13 14.5914 108.241 13.7941 109.696 12.8561C110.424 12.3871 111.01 12.0823 111.01 12.1526C111.01 12.692 107.796 17.8274 106.2 19.8206C102.023 25.0733 95.6642 29.6928 86.2548 34.2889C81.0926 36.8214 77.4555 38.2753 73.9123 39.2367C71.7066 39.823 70.6507 39.9871 67.9053 40.0809C66.0516 40.1513 64.5499 40.1747 64.5499 40.1278C64.5499 40.0809 64.808 38.9788 65.1365 37.6891C65.465 36.3993 65.8404 34.1716 66.0047 32.7647C66.4505 28.3796 65.4884 24.2994 63.4704 22.2359C62.1564 20.8758 60.9363 20.3599 59.0121 20.3599C57.6043 20.3599 57.1115 20.4537 55.7975 21.1103C52.8878 22.5407 50.5648 25.9878 49.5089 30.4197C48.453 34.922 49.2742 38.0877 52.3481 41.1127C53.4744 42.2148 54.46 42.9183 55.9852 43.6921C57.1584 44.2549 58.1439 44.7473 58.1909 44.7708C58.5898 45.0053 54.5304 53.4705 52.0666 57.6211C47.4674 65.3125 39.3486 74.575 30.5728 82.0789C22.2427 89.2309 16.7285 92.4435 9.87677 94.1553C8.28116 94.554 7.13138 94.6478 4.2452 94.6478C1.17131 94.6712 0.608154 94.7181 0.608154 95.023C0.608154 95.234 1.19478 95.5857 2.13337 95.9609C3.54126 96.4768 3.96363 96.5472 7.41296 96.5237C10.5572 96.5237 11.4724 96.4299 13.1149 96.0078C21.7265 93.6863 31.1594 87.1908 42.6102 75.7006C49.2977 69.0175 52.5828 64.9373 56.1494 58.9343C58.0501 55.7217 60.6312 50.6801 61.7575 47.9365L62.5553 45.9902L64.0806 46.1543C71.3547 46.9047 77.7136 45.3101 88.3667 40.034C96.2274 36.1414 101.976 32.3426 106.505 28.0748C108.617 26.0816 111.855 22.2828 112.794 20.7117C113.028 20.313 113.286 19.9847 113.357 19.9847C113.427 19.9847 113.662 20.782 113.873 21.72C114.084 22.6814 114.647 24.276 115.093 25.2609C115.82 26.8085 116.008 27.043 116.454 26.9727C116.876 26.9258 117.228 26.4333 117.956 24.9795C119.317 22.2828 119.833 20.2661 120.772 13.8879C121.757 7.25168 121.781 4.4143 120.889 2.56179C119.95 0.615488 118.12 -0.322489 116.102 0.0996005ZM60.7016 25.7767C61.4525 26.9023 61.8279 29.2942 61.6637 31.9205C61.4759 34.7813 60.5139 38.9788 60.0681 38.9788C59.5284 38.9788 57.1584 37.6422 56.2198 36.8214C54.8354 35.6021 54.3426 34.2889 54.5538 32.2957C54.8589 29.2473 56.1964 26.2223 57.5808 25.3547C58.7306 24.6512 60.0681 24.8388 60.7016 25.7767Z"
                            fill="currentColor"
                        ></path>
                    </svg>
                </span>
                <article className="card" data-active="false">
                    <button aria-label="Flip card" aria-pressed="false"></button>
                    <div className="card__content">
                        <div className="card__rear card__face">
                            <img className="backdrop" src="https://assets.codepen.io/605876/techtrades-backdrop.png" alt="" />
                            <div className="card__emboss">
                                <div className="wordmark">
                                    <img src="https://assets.codepen.io/605876/techtrades-wordmark.png" alt="Tech Trades" />
                                </div>
                                <div className="wordmark">
                                    <img src="https://assets.codepen.io/605876/techtrades-wordmark.png" alt="Tech Trades" />
                                </div>
                                <img className="gemstone" src="https://assets.codepen.io/605876/techtrades-gemstone.png" alt="" />
                            </div>
                            <div className="spotlight"></div>
                        </div>
                        <div className="card__front">
                            <div className="img">
                                {/* Using Dr.Zoabi's image as replacement for the headshot */}
                                <img src={card.frontImage} alt={card.frontName} decoding="async" />
                            </div>
                            <div className="debug">
                                <div className="refraction refraction--debug"></div>
                                <div className="refraction refraction--debug"></div>
                            </div>
                            <div className="debug debug--clipped">
                                <div className="refraction refraction--debug"></div>
                                <div className="refraction refraction--debug"></div>
                            </div>

                            <div className="pattern">
                                <div className="refraction"></div>
                                <div className="refraction"></div>
                            </div>
                            <div className="watermark">
                                <div className="refraction"></div>
                                <div className="refraction"></div>
                            </div>
                            <div
                                className="card__frame card__emboss"
                                style={{ '--card-footer-text': `"${card.footerText.replace(/"/g, '\\"')}"` } as React.CSSProperties}
                            >
                                <h3>
                                    <span>{card.frontName}</span><br />
                                    <span>{card.frontRole}</span>
                                </h3>
                                <svg className="signature" viewBox="0 0 271 209" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="sig" d="M40.3725 26.8984C58.6558 41.1564 141.659 43.1867 128.248 5.48254C127.911 4.53766 127.085 2.2403 125.938 2.0095C124.714 1.76297 121.929 6.39448 121.627 6.82375C100.965 36.1863 95.2641 73.5992 74.5923 102.644C63.7045 117.942 14.7891 145.678 5.55986 113.481C-17.5939 32.705 78.7483 76.0672 105.741 67.4678C119.757 63.0021 125.297 50.6825 132.831 39.1622C135.218 35.5126 137.628 24.6153 140.043 28.2467C144.771 35.3581 119.642 69.8761 115.559 78.4692C110.959 88.1482 129.228 46.7461 136.796 54.3333C146.229 63.7897 128.236 82.7359 153.367 61.6804C157.634 58.1059 166.582 46.4029 161.033 46.8455C153.977 47.4085 141.565 67.0198 151.685 70.0327C161.531 72.9635 176.039 38.7196 174.012 48.7901C173.009 53.769 168.343 67.3695 175.978 68.9069C186.537 71.0328 191.574 35.8659 197.537 44.8359C240.356 109.24 81.7126 283.324 50.2184 167.261C25.2159 75.1229 240.563 89.2082 268.88 137.08" stroke="currentColor" strokeWidth="4" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" style={{ "--path-speed": 0.831875 } as React.CSSProperties}></path>
                                    <path className="ear" d="M187.183 101.246C182.107 82.5407 155.739 77.9455 151.5 99" stroke="currentColor" strokeWidth="4" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" style={{ "--path-speed": 0.031875, "--path-delay": 0.831875 } as React.CSSProperties}></path>
                                    <path className="ear" d="M117.998 100.704C117.998 91.1516 103.912 87.3662 96.5585 89.3717C84.7816 92.5836 80.6315 99.053 80.6315 110.505" stroke="currentColor" strokeWidth="4" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" style={{ "--path-speed": 0.035625, "--path-delay": 0.86375 } as React.CSSProperties}></path>
                                    <path className="eye" d="M170.025 108.347C168.627 105.551 162.781 110.631 165.494 114.577C168.207 118.523 173.936 114.091 171.643 109.965C171.035 108.871 168.547 107.832 167.355 108.428" stroke="currentColor" strokeWidth="4" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" style={{ "--path-speed": 0.0175, "--path-delay": 0.899375 } as React.CSSProperties}></path>
                                    <path className="eye" d="M102.952 112.797C97.2672 112.797 96.7371 120.527 102.224 119.917C108.363 119.235 105.409 110.012 100.363 113.04" stroke="currentColor" strokeWidth="4" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" style={{ "--path-speed": 0.01625, "--path-delay": 0.916875 } as React.CSSProperties}></path>
                                    <path className="nose" d="M144.745 123.82C146.652 122.562 141.479 121.621 140.561 121.402C136.485 120.429 124.736 118.793 124.42 125.721C123.695 141.628 160.767 131.457 140.492 121.735" stroke="currentColor" strokeWidth="4" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" pathLength="1" style={{ "--path-speed": 0.04, "--path-delay": 0.933125 } as React.CSSProperties}></path>
                                </svg>
                                <div className="sticker">
                                    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M61.934 31.992c.021-.713.209-10.904-5.822-17.538c-.268-.593-1.539-2.983-5.641-5.904a41.959 41.959 0 0 0-5.775-3.763l-.008-.004C44.432 4.646 39.43 2 33.359 2c-.461 0-.917.027-1.368.058V2.05c-4.629-.101-9.227 1.09-11.998 2.341c-2.458 1.11-5.187 2.971-5.384 3.115C11.205 9.41 4.75 17.051 4.239 21.1c-2.063 2.637-3.787 14.482.004 21.697c2.658 10.027 12.664 15.045 13.46 15.43c.484.309 5.937 3.68 12.636 3.68c.281 0 1.98.094 2.586.094c7.241 0 17.971-5.104 20.217-9.102c6.171-4.514 9.37-16.147 8.792-20.907M17.758 47.055c-2.869-4.641-4.504-10.705-4.854-12.098c.908-1.361 5.387-7.965 7.939-9.952c1.445.266 7.479 1.374 13.17 2.404c.715 1.853 3.852 10.029 4.75 13.185c-.99 1.174-4.879 5.702-8.708 9.248c-4.065.019-10.979-2.326-12.297-2.787M53.824 14.58c-.012.45-.119 2.05-.885 3.887c-1.521-.777-5.344-2.441-10.584-2.722c-.793-1.171-3.777-5.254-8.49-8.086c.645-1.262 1.543-2.801 2.068-3.27c.17-.048.434-.092.836-.092c2.527 0 6.893 1.655 7.273 1.802c.403.213 8.251 4.439 9.782 8.481M11.773 34.012c-3.423-.584-5.458-1.648-6.066-2.008c-1.273-4.617-.248-9.607-.09-10.322c1.256-2.246 4.832-7.971 7.191-9.058c2.445-.499 5.494.121 6.736.424c-.117 1.615-.342 6.127.326 10.862c-2.706 2.178-6.989 8.447-8.097 10.102M31.685 3.53c.768.057 1.895.225 2.667.454c-.77 1.024-1.559 2.542-1.932 3.292c-1.57.257-7.533 1.397-12.211 4.43c-.943-.25-3.791-.917-6.488-.687c.668-1.293 1.666-2.249 1.773-2.347c.371-.266 7.513-5.263 16.191-5.155v.013m19.096 38.093c-1.17-.048-5.678-.305-10.621-1.466c-.947-3.302-4.074-11.444-4.789-13.296a556.586 556.586 0 0 1 6.928-9.654c5.688.312 9.682 2.387 10.455 2.82c3.295 5.299 4.018 10.711 4.117 11.615c-1.75 5.446-5.211 9.113-6.09 9.981M3.655 28.519c.084 1.266.287 2.599.654 3.917a11.738 11.738 0 0 0-.682 2.651a33.039 33.039 0 0 1 .028-6.568m9.644 23.359c1.508-1.453 3.367-2.867 4.088-3.401c1.63.574 8.324 2.837 12.591 2.837c.727.975 3.104 4.028 6.018 6.362c-1.814 1.775-4.434 2.613-4.897 2.752c-8.127.218-16.042-4.35-17.8-8.55m21.463 8.538c.922-.537 1.883-1.244 2.678-2.139c1.297-.179 6.863-1.137 11.893-4.832c.332.036.879.08 1.49.063c-3.018 2.957-10.382 6.26-16.061 6.908m15.424-8.376c1.807-4.708 1.73-8.258 1.641-9.392c.992-.972 4.396-4.599 6.285-10.113c1.018.17 1.68.429 1.994.574c.109.4.291 1.324.188 2.725c-.77 5.043-3.428 12.6-8.084 15.941c-.468.239-1.292.291-2.024.265" fill="currentColor"></path>
                                    </svg>
                                </div>
                                <img src={card.cutoutImage} alt="" decoding="async" />
                            </div>
                            <div className="spotlight"></div>
                            <div className="glare-container">
                                <div className="glare"></div>
                            </div>
                        </div>
                    </div>
                </article>
            </div>

            {/* SVG Filters for text outline + lighting emboss */}
            <svg className="sr-only" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <filter id="lighting">
                        <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur"></feGaussianBlur>
                        <feSpecularLighting result="lighting" in="blur" surfaceScale="8" specularConstant="12" specularExponent="120" lightingColor="hsl(0 0% 6%)">
                            <fePointLight x="50" y="50" z="300"></fePointLight>
                        </feSpecularLighting>
                        <feComposite in="lighting" in2="SourceAlpha" operator="in" result="composite"></feComposite>
                        <feComposite in="SourceGraphic" in2="composite" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="litPaint"></feComposite>
                    </filter>
                    <filter id="sticker">
                        <feMorphology in="SourceAlpha" result="dilate" operator="dilate" radius="2"></feMorphology>
                        <feFlood floodColor="hsl(0 0% 100%)" result="outlinecolor"></feFlood>
                        <feComposite in="outlinecolor" in2="dilate" operator="in" result="outlineflat"></feComposite>
                        <feMerge result="merged">
                            <feMergeNode in="outlineflat"></feMergeNode>
                            <feMergeNode in="SourceGraphic"></feMergeNode>
                        </feMerge>
                    </filter>
                </defs>
            </svg>
        </div>
    );
};
