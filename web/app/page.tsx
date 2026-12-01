import Banner from "./home/Banner"
import Navbar from "./home/Navbar"

export default function Home() {
  return (
    <div className="min-h-dvh bg-background">
      <Navbar />
      <main>
        <Banner />
      </main>
    </div>
  )
}
