import {createChatService} from '../../server/chat-service.mjs';
const handle=createChatService();
export default async (request,context)=>handle(request,{clientId:context.ip||'unknown'});
export const config={path:'/api/chat'};
