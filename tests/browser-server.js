import {createApp} from '../server/app.js'
process.env.OPENAI_API_KEY=''
process.env.LOCAL_PRACTICE='true'
createApp({production:false,limit:100}).listen(4173,'127.0.0.1')
