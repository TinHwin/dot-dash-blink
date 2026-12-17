import Camera from './components/Camera';
import MorseCodeChart from './components/CameraCodeChart';
import MorseCodeTiming from './components/MorseCodeTiming';

import './App.css'

function App() {
  return (
    <div
      className='bg-[#EFEFEF] flex flex-col gap-4 items-center justify-center p-4'
    >
      <Camera />

      <MorseCodeTiming />

      <MorseCodeChart />
    </div>
  );
}

export default App
