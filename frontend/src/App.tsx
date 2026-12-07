import Camera from './components/Camera'
import MorseCodeChart from './components/MorseCodeChart'
import MorseCodeTiming from './components/MorseCodeTiming'

import { ThemeProvider } from '@mui/material/styles'

import theme from './theme.js'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <div className='flex flex-col justify-center items-center bg-[#EFEFEF] gap-4 p-4'>
        <div
          className='w-[90%] p-4 font-bold text-black'
        >
          <p>
            Dot Dash Blink
          </p>
        </div>

        <Camera />

        <MorseCodeTiming />

        <MorseCodeChart />
      </div>
    </ThemeProvider>
  )
}

export default App
