import './App.css'
import { useEffect, useRef, useState } from 'react'
import { URL } from './constants';
import RecentSearch from './Components/RecentSearch';
import QuestionAnswer from './Components/QuestionAnswer';

function App() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState([]);
  const [recentHistory, setRecentHistory] = useState(JSON.parse(localStorage.getItem('history')));
  const [selectedHistory, setSelectedHistory] = useState('');
  const scrollToAns = useRef();
  const [loader,setLoader] = useState(false);

  

  const askQuestion = async () => {
    if(!question && !selectedHistory)
    {
      return false;
    }

    if(question)
    {
       if (localStorage.getItem('history')) {
      let history = JSON.parse(localStorage.getItem('history'))
      history = [question, ...history];
      localStorage.setItem('history', JSON.stringify(history));
      setRecentHistory(history);
    } else {
      localStorage.setItem('history', JSON.stringify([question]));
      setRecentHistory([question]);
    }
    }

    const payloadData = question ? question : selectedHistory
   
    const payload = {
    "contents": [
      {
        "parts": [
          {
            "text": question
          }
        ]
      }
    ]
  }
  setLoader(true);
    let response = await fetch(URL, {
      method: 'POST',
      body: JSON.stringify(payload),
    })

    response = await response.json();

    let dataString = response.candidates[0].content.parts[0].text;
    dataString = dataString.split("* ");
    dataString = dataString.map((item) => item.trim())
    setResult([...result, { type: 'q', text: question ? question : selectedHistory }, { type: 'a', text: dataString }])
    setQuestion('')

    setTimeout(() => {
      scrollToAns.current.scrollTop = scrollToAns.current.scrollHeight;
    }, 500);
    setLoader(false);

  }


  const isEnter = (event) => {
    if(event.key == 'Enter'){
      askQuestion();
    }
  }

  useEffect(()=>{
    console.log(selectedHistory);
    askQuestion();
  },[selectedHistory])

  const [darkMode,setDarkMode] = useState('dark');
  useEffect(()=>{
    if(darkMode == 'dark'){
      document.documentElement.classList.add('dark');
    }else{
      document.documentElement.classList.remove('dark');
    }
  },[darkMode])


  return (
     <div className={darkMode === 'dark' ? 'dark': 'light'}>
    <div className='grid grid-cols-5 h-screen text-center'>
      <select onChange={(event)=>setDarkMode(event.target.value)} className='fixed text-white bottom-0 p-3 '>
        <option className='bg-zinc-600' value="dark">Dark</option>
        <option className='bg-zinc-600' value="light">Light</option>
      </select>
      <RecentSearch recentHistory={recentHistory} setSelectedHistory={setSelectedHistory} setRecentHistory={setRecentHistory}/>
      <div className='col-span-4 p-10'>
        <h1 className='text-4xl bg-clip-text text-transparent bg-gradient-to-r from-pink-700 to-violet-700'>Hello,User Ask me Anything</h1>
        {loader ? <button
          type="button"
          className="pointer-events-none inline-block rounded bg-primary px-6 pb-2 pt-2.5 text-xs font-medium uppercase leading-normal text-white shadow-primary-3 transition duration-150 ease-in-out hover:bg-primary-accent-300 hover:shadow-primary-2 focus:bg-primary-accent-300 focus:shadow-primary-2 focus:outline-none focus:ring-0 active:bg-primary-600 active:shadow-primary-2 disabled:opacity-70 dark:shadow-black/30 dark:hover:shadow-dark-strong dark:focus:shadow-dark-strong dark:active:shadow-dark-strong"
          disabled>
          <div
            className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-solid border-current border-e-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"
            role="status">
            <span
              className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]"
            >Loading...</span
            >
          </div>
        </button> : null}


        <div  ref= {scrollToAns} className='container h-120 overflow-y-scroll pr-2'>
          <div className='dark:text-zinc-300 text-zinc-800'>
            <ul>
              {
                result.map((item, index) => (
                  <QuestionAnswer item={item} key={index} index={index}/>
                ))
              }
            </ul>
          </div>
        </div>
        <div className='dark:bg-zinc-800 bg-red-100 w-1/2 dark:text-white text-zinc-800 p-1 pr-5 m-auto rounded-4xl border border-zinc-700 flex h-16'>
          <input type='text' value={question} onKeyDown={isEnter} className='w-full h-full p-3 outline-none' onChange={(event) => setQuestion(event.target.value)} placeholder='Ask me anything' />
          <button onClick={askQuestion}>Ask</button>
        </div>
      </div>
    </div>
     </div>
  )
}

export default App
