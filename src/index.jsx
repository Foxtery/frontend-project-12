import { rootOptions } from './instrument.js'
import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init.jsx'

const socket = io()
const app = await init(socket)
const root = createRoot(document.getElementById('root'), rootOptions)
root.render(app)
