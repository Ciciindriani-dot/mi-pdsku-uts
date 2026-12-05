<?php

namespace App\Http\Controllers;

use App\Exceptions\CartItemNotFoundException;
use App\Http\Requests\AddCartItemRequest;
use App\Http\Requests\UpdateCartItemRequest;
use App\Exceptions\ProductNotFoundException;
use App\Services\CartItemService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class CartController extends Controller
{
    public function __construct(private CartItemService $cartService)
    {
    }

    public function show(int $userId): JsonResponse
    {
        try {
            return response()->json([
                'message' => 'Berhasil mengambil keranjang',
                'data' => $this->cartService->getCart($userId),
            ]);
        } catch (Throwable $e) {
            return $this->errorResponse($e, 'mengambil keranjang');
        }
    }

    public function store(AddCartItemRequest $request): JsonResponse
    {
        try {
            $data = $request->validated();
            $item = $this->cartService->addItem($data['user_id'], $data['product_id'], $data['quantity'] ?? 1);

            return response()->json([
                'message' => 'Item berhasil ditambahkan ke keranjang',
                'data' => $item,
            ], $item->wasRecentlyCreated ? 201 : 200);
        } catch (ProductNotFoundException $e) {
            return response()->json(['message' => $e->getMessage()], 404);
        } catch (Throwable $e) {
            return $this->errorResponse($e, 'menambahkan item');
        }
    }

    public function update(UpdateCartItemRequest $request, int $id): JsonResponse
    {
        try {
            $item = $this->cartService->findItem($id);
            if ($denied = $this->authorizeOwner($request, (int) $item->user_id)) {
                return $denied;
            }

            $item = $this->cartService->updateQuantity($id, $request->validated()['quantity']);
            return response()->json([
                'message' => 'Jumlah item berhasil diperbarui',
                'data' => $item
            ]);
        } catch (CartItemNotFoundException $e) {
            return response()->json(['message' => $e->getMessage()], 404);
        } catch (Throwable $e) {
            return $this->errorResponse($e, 'memperbarui item');
        }
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        try {
            $item = $this->cartService->findItem($id);
            if ($denied = $this->authorizeOwner($request, (int) $item->user_id)) {
                return $denied;
            }

            $this->cartService->removeItem($id);
            return response()->json(['message' => 'Item berhasil dihapus dari keranjang']);
        } catch (CartItemNotFoundException $e) {
            return response()->json(['message' => $e->getMessage()], 404);
        } catch (Throwable $e) {
            return $this->errorResponse($e, 'menghapus item');
        }
    }

    private function authorizeOwner(Request $request, int $ownerId): ?JsonResponse
    {
        $userIdHeader = $request->header('X-User-Id');
        $isAdmin = $request->header('X-User-Role') === 'admin';

        if ($isAdmin) {
            return null;
        }

        if ($userIdHeader === null || !is_numeric($userIdHeader) || (int) $userIdHeader !== $ownerId) {
            return response()->json(['message' => 'Item ini bukan milikmu'], 403);
        }

        return null;
    }

    public function clear(int $userId): JsonResponse
    {
        try {
            return response()->json([
                'message' => 'Keranjang berhasil dikosongkan',
                'data' => ['deleted_items' => $this->cartService->clearCart($userId)],
            ]);
        } catch (Throwable $e) {
            return $this->errorResponse($e, 'mengosongkan keranjang');
        }
    }

    private function errorResponse(Throwable $e, string $action): JsonResponse
    {
        Log::error("Gagal {$action}", [
            'error' => $e->getMessage(),
            'file' => $e->getFile(),
            'line' => $e->getLine(),
        ]);

        $body = ['message' => "Gagal {$action}"];

        if (config('app.debug')) {
            $body['error'] = $e->getMessage();
            $body['location'] = $e->getFile() . ':' . $e->getLine();
        }

        return response()->json($body, 500);
    }
}