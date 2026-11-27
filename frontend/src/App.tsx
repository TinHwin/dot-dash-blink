import Camera from './components/Camera'
import MorseCodeChart from './components/MorseCodeChart'
import MorseCodeTiming from './components/MorseCodeTiming'

function App() {
  return (
    <div className='flex flex-col justify-center items-center bg-[#EFEFEF] gap-4 p-4'>
      <Camera />

      <MorseCodeTiming />

      <MorseCodeChart />
    </div>
  )
}

export default App
