import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">Multiplayer Quiz App</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/host" className="p-6 border rounded-lg hover:bg-gray-100 text-center">
          <h2 className="text-2xl font-semibold mb-2">Host Game</h2>
          <p>Control the game flow</p>
        </Link>
        <Link href="/screen" className="p-6 border rounded-lg hover:bg-gray-100 text-center">
          <h2 className="text-2xl font-semibold mb-2">Shared Screen</h2>
          <p>Display for everyone</p>
        </Link>
        <Link href="/play" className="p-6 border rounded-lg hover:bg-gray-100 text-center">
          <h2 className="text-2xl font-semibold mb-2">Join Game</h2>
          <p>Play on your device</p>
        </Link>
      </div>
    </main>
  )
}
