import type { ReactNode } from 'react';

interface Props {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer: ReactNode;
}

export default function AuthLayout({ title, subtitle, children, footer }: Props) {
    return (
        <div className="min-h-screen flex bg-slate-950 text-slate-100">
            {/* ───── Left: brand panel ───── */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 p-12 flex-col">
                {/* grid pattern */}
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                        backgroundImage:
                            'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                        backgroundSize: '40px 40px',
                    }}
                />
                {/* glows */}
                <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[140px] opacity-20" />
                <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-purple-500 rounded-full blur-[140px] opacity-20" />

                {/* logo — top */}
                <div className="relative flex items-center gap-3 text-xl font-bold">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 text-white font-mono text-sm">
                        {'{ }'}
                    </span>
                    DevCanvas
                </div>

                {/* tagline — vertically centered */}
                <div className="relative flex-1 flex flex-col justify-center">
                    <h1 className="text-4xl font-bold leading-tight mb-6">
                        A collaborative
                        <br />
                        programming
                        <br />
                        <span className="text-indigo-400">environment.</span>
                    </h1>
                    <p className="text-slate-400 text-lg max-w-md">
                        Write code together. Version everything. Review every change — all in one place.
                    </p>
                </div>
            </div>

            {/* ───── Right: form panel ───── */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
                <div className="w-full max-w-md">
                    {/* mobile-only logo */}
                    <div className="lg:hidden mb-10 flex items-center gap-3 text-xl font-bold">
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-indigo-600 text-white font-mono text-sm">
                            {'{ }'}
                        </span>
                        DevCanvas
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold mb-2">{title}</h2>
                        <p className="text-slate-400">{subtitle}</p>
                    </div>

                    {children}

                    <div className="mt-8 text-sm text-slate-400">{footer}</div>
                </div>
            </div>
        </div>
    );
}