import { ChillButton } from '@/components/ChillButton';
import { ChillCard } from '@/components/ChillCard';
import { ChillLogo } from '@/components/ChillLogo';
import { CodeBlock } from '@/components/CodeBlock';
import { Mascot } from '@/components/Mascot';
import { Modal } from '@/components/Modal';
import { Pill } from '@/components/Pill';
import { ProgressBar } from '@/components/ProgressBar';
import { fireToast, ToastContainer } from '@/components/Toast';
import { useState } from 'react';

export default function UiPreview() {
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <div className="bg-canvas min-h-screen">
            <ToastContainer />

            <header className="border-line/80 sticky top-0 z-20 border-b bg-white/85 px-4 py-4 backdrop-blur-md">
                <div className="mx-auto flex max-w-md items-center justify-between gap-3">
                    <ChillLogo size="md" />
                    <span className="text-muted text-xs font-extrabold">UI Preview</span>
                </div>
            </header>

            <main className="mx-auto max-w-md space-y-10 px-4 py-8">
                {/* Maskot ChillCode */}
                <section>
                    <h2 className="text-ink mb-4 text-lg font-black">Maskot ChillCode</h2>
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                        <div className="cc-surface flex flex-col items-center rounded-2xl p-3">
                            <Mascot expression="cool" size={60} interactive showBubble />
                            <span className="text-ink mt-1.5 text-xs font-bold">Cool (ketuk)</span>
                        </div>
                        <div className="cc-surface flex flex-col items-center rounded-2xl p-3">
                            <Mascot expression="think" size={60} />
                            <span className="text-ink mt-1.5 text-xs font-bold">Think</span>
                        </div>
                        <div className="cc-surface flex flex-col items-center rounded-2xl p-3">
                            <Mascot expression="cheer" size={60} />
                            <span className="text-ink mt-1.5 text-xs font-bold">Cheer</span>
                        </div>
                        <div className="cc-surface flex flex-col items-center rounded-2xl p-3">
                            <Mascot expression="encourage" size={60} />
                            <span className="text-ink mt-1.5 text-xs font-bold">Encourage</span>
                        </div>
                        <div className="cc-surface flex flex-col items-center rounded-2xl p-3">
                            <Mascot expression="happy" size={60} />
                            <span className="text-ink mt-1.5 text-xs font-bold">Happy</span>
                        </div>
                        <div className="cc-surface flex flex-col items-center rounded-2xl p-3">
                            <Mascot expression="celebrate" size={60} />
                            <span className="text-ink mt-1.5 text-xs font-bold">Celebrate</span>
                        </div>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">ChillButton</h2>
                    <div className="flex flex-wrap gap-3">
                        <ChillButton variant="primary">Primary</ChillButton>
                        <ChillButton variant="secondary">Secondary</ChillButton>
                        <ChillButton variant="danger">Danger</ChillButton>
                        <ChillButton variant="ghost">Ghost</ChillButton>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <ChillButton disabled>Disabled</ChillButton>
                        <ChillButton loading>Loading</ChillButton>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">ChillCard</h2>
                    <ChillCard>
                        <h3 className="text-base font-bold text-ink">Kartu Sederhana</h3>
                        <p className="mt-2 text-sm text-body">Konten kartu bisa berisi teks, gambar, atau komponen lain.</p>
                    </ChillCard>
                    <ChillCard className="mt-3 bg-snow">
                        <h3 className="text-base font-bold text-ink">Kartu dengan latar Snow</h3>
                        <p className="mt-2 text-sm text-body">Menggunakan latar belakang `bg-snow` untuk variasi.</p>
                    </ChillCard>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">Pill</h2>
                    <div className="flex flex-wrap gap-3">
                        <Pill status="locked">Terkunci</Pill>
                        <Pill status="open">Terbuka</Pill>
                        <Pill status="passed">Lulus</Pill>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">ProgressBar</h2>
                    <div className="space-y-4">
                        <div>
                            <p className="mb-1 text-xs font-bold text-muted">0%</p>
                            <ProgressBar value={0} max={100} />
                        </div>
                        <div>
                            <p className="mb-1 text-xs font-bold text-muted">45%</p>
                            <ProgressBar value={45} max={100} />
                        </div>
                        <div>
                            <p className="mb-1 text-xs font-bold text-muted">100%</p>
                            <ProgressBar value={100} max={100} />
                        </div>
                        <div>
                            <p className="mb-1 text-xs font-bold text-muted">XP bar (3/5)</p>
                            <ProgressBar value={3} max={5} barClassName="bg-forest" />
                        </div>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">Toast</h2>
                    <div className="flex flex-wrap gap-3">
                        <ChillButton variant="primary" onClick={() => fireToast('success', 'Jawaban benar! +10 XP')}>
                            Toast Sukses
                        </ChillButton>
                        <ChillButton variant="danger" onClick={() => fireToast('error', 'Jawaban belum tepat.')}>
                            Toast Error
                        </ChillButton>
                        <ChillButton variant="secondary" onClick={() => fireToast('info', 'Streak kamu sudah 3 hari!')}>
                            Toast Info
                        </ChillButton>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">Modal</h2>
                    <ChillButton variant="secondary" onClick={() => setModalOpen(true)}>
                        Buka Modal
                    </ChillButton>
                    <Modal
                        open={modalOpen}
                        onClose={() => setModalOpen(false)}
                        title="Keluar dari Pelajaran?"
                        description="Progres sesi ini tidak akan disimpan."
                        footer={
                            <div className="flex w-full gap-3">
                                <ChillButton variant="secondary" className="flex-1" onClick={() => setModalOpen(false)}>
                                    Batal
                                </ChillButton>
                                <ChillButton variant="danger" className="flex-1" onClick={() => setModalOpen(false)}>
                                    Keluar
                                </ChillButton>
                            </div>
                        }
                    >
                        <p className="text-sm text-body">Kamu yakin ingin keluar sekarang?</p>
                    </Modal>
                </section>

                <section>
                    <h2 className="text-ink mb-4 text-lg font-black">CodeBlock</h2>
                    <CodeBlock showOutput>{`def greet(name):
    print(f"Hello, {name}!")

greet("ChillCode")`}</CodeBlock>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">Typography</h2>
                    <div className="space-y-3">
                        <p className="text-3xl font-black leading-tight text-ink">Display / 30px Black</p>
                        <p className="text-2xl font-black leading-snug text-ink">Heading / 24px Black</p>
                        <p className="text-xl font-black text-ink">Subheading / 20px Black</p>
                        <p className="text-lg leading-relaxed text-body">Body text / 18px Regular. Teks isi untuk materi pelajaran, dibatasi maksimal 65ch.</p>
                        <p className="text-[17px] font-bold leading-snug text-ink">Option text / 17px Bold</p>
                        <p className="text-sm font-extrabold uppercase tracking-wider text-muted">Label / 14px ExtraBold</p>
                        <p className="text-xs font-extrabold text-muted">Tab Bar / 12px ExtraBold</p>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">Color Palette</h2>
                    <div className="grid grid-cols-3 gap-2">
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-brand" />
                            <span className="text-xs font-bold text-muted">Brand</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-brand-dark" />
                            <span className="text-xs font-bold text-muted">Brand Dark</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-brand-soft" />
                            <span className="text-xs font-bold text-muted">Brand Soft</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-ink" />
                            <span className="text-xs font-bold text-muted">Ink</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-forest" />
                            <span className="text-xs font-bold text-muted">Forest</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-cherry" />
                            <span className="text-xs font-bold text-muted">Cherry</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-flame" />
                            <span className="text-xs font-bold text-muted">Flame</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg bg-snow" />
                            <span className="text-xs font-bold text-muted">Snow</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="h-12 w-full rounded-lg border border-line bg-white" />
                            <span className="text-xs font-bold text-muted">Line</span>
                        </div>
                    </div>
                </section>

                <section>
                    <h2 className="mb-4 text-lg font-black text-ink">Focus & Accessibility</h2>
                    <p className="mb-3 text-sm text-body">Gunakan Tab untuk navigasi keyboard. Indikator fokus biru 3px akan terlihat.</p>
                    <div className="flex flex-wrap gap-3">
                        <ChillButton variant="primary">Tab ke sini</ChillButton>
                        <ChillButton variant="secondary">Lalu ke sini</ChillButton>
                    </div>
                </section>
            </main>
        </div>
    );
}

