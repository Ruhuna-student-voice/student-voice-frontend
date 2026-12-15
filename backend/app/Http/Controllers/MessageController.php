<?php
namespace App\Http\Controllers;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MessageController extends Controller
{

    public function getMessages($contactId)
    {

        $myId = 1;

        $messages = Message::where(function($q) use ($myId, $contactId) {
            $q->where('sender_id', $myId)->where('receiver_id', $contactId);
        })->orWhere(function($q) use ($myId, $contactId) {
            $q->where('sender_id', $contactId)->where('receiver_id', $myId);
        })->orderBy('created_at', 'asc')->get();

        return response()->json($messages);
    }


    public function sendMessage(Request $request)
    {
        $request->validate([
            'receiver_id' => 'required',
            'body' => 'required|string'
        ]);

        $message = Message::create([
            'sender_id' => 1,
            'receiver_id' => $request->receiver_id,
            'complaint_reference' => $request->complaint_reference,
            'body' => $request->body,
        ]);

        return response()->json($message, 201);
    }
}