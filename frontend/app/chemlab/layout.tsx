import Navbar from "./_components/Navbar"

export default function ChemLabLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-white flex flex-col">
            <Navbar />
            <main className="flex-grow">{children}</main>
        </div>
    )
}
