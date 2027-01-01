<?php

namespace App\Http\Controllers;

use App\Http\Middleware\RequireDeanProctorRole;
use App\Models\StaffMessage;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeanProctorPortalController extends Controller
{
    public static function title(string $role): string
    {
        return match ($role) {
            'dean' => 'Dean',
            'chairperson' => 'Chairperson',
            'dcsc' => 'Deputy Counselling',
            default => 'Deputy Proctor',
        };
    }

    public function profile(Request $request): array
    {
        $user = $request->user();
        $title = self::title($user->role);

        return ['data' => [
            'name' => $user->name,
            'email' => $user->email,
            'title' => $title,
            'role' => $title,
            'faculty' => 'Faculty of Science',
            'member_since' => $user->created_at?->format('d M Y') ?? '—',
        ]];
    }

    public function updateProfile(Request $request): array
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255']]);
        $request->user()->update($data);

        return $this->profile($request);
    }

    private function contacts(User $user): Builder
    {
        return User::query()->whereKeyNot($user->id)
            ->whereIn('role', array_diff(RequireDeanProctorRole::ROLES, ['super_admin']));
    }

    private function unreadMessages(User $user): Builder
    {
        return StaffMessage::where('recipient_id', $user->id)
            ->whereIn('sender_id', $this->contacts($user)->select('id'))
            ->whereNull('read_at');
    }

    private function selectContact(Collection $contacts, ?int $contactId): ?User
    {
        if ($contactId !== null) {
            $contact = $contacts->find($contactId);
            abort_unless($contact, 404, 'This recipient is unavailable.');

            return $contact;
        }

        return $contacts->count() === 1 ? $contacts->first() : null;
    }

    public function unreadCount(Request $request): array
    {
        return ['count' => $this->unreadMessages($request->user())->count()];
    }

    public function messages(Request $request): array
    {
        $data = $request->validate(['contact_id' => ['sometimes', 'required', 'integer', 'min:1']]);
        $user = $request->user();
        $contacts = $this->contacts($user)->orderBy('name')->orderBy('id')->get();
        $other = $this->selectContact($contacts, $data['contact_id'] ?? null);
        $messages = [];

        if ($other) {
            $conversation = StaffMessage::where(function ($query) use ($user, $other) {
                $query->where('sender_id', $user->id)->where('recipient_id', $other->id);
            })->orWhere(function ($query) use ($user, $other) {
                $query->where('sender_id', $other->id)->where('recipient_id', $user->id);
            })->orderByDesc('id')->limit(100)->get()->reverse();

            $unreadIds = $conversation
                ->filter(fn ($message) => $message->recipient_id === $user->id && $message->read_at === null)
                ->modelKeys();
            StaffMessage::whereIn('id', $unreadIds)->whereNull('read_at')->update(['read_at' => now()]);

            $messages = $conversation->map(fn ($message) => [
                'id' => $message->id,
                'mine' => $message->sender_id === $user->id,
                'body' => $message->body,
                'sent_at' => $message->created_at->toIso8601String(),
                'read' => $message->read_at !== null || $message->recipient_id === $user->id,
            ])->values();
        }

        $unreadBySender = $this->unreadMessages($user)
            ->selectRaw('sender_id, COUNT(*) AS unread_count')
            ->groupBy('sender_id')
            ->pluck('unread_count', 'sender_id');

        return ['data' => [
            'contacts' => $contacts->map(fn (User $contact) => [
                'id' => $contact->id,
                'name' => $contact->name, 'role' => self::title($contact->role),
                'email' => $contact->email,
                'unread_count' => (int) ($unreadBySender[$contact->id] ?? 0),
            ]),
            'other' => $other ? ['id' => $other->id, 'name' => $other->name, 'title' => self::title($other->role)] : null,
            'messages' => $messages,
        ]];
    }

    public function sendMessage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'contact_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'body' => ['required', 'string', 'max:2000'],
        ]);
        $user = $request->user();
        $other = $this->selectContact($this->contacts($user)->get(), $data['contact_id'] ?? null);
        abort_unless($other, 422, 'Choose a recipient before sending a message.');

        StaffMessage::create([
            'sender_id' => $user->id,
            'recipient_id' => $other->id,
            'body' => $data['body'],
        ]);

        return response()->json(['message' => 'Message sent.'], 201);
    }
}
