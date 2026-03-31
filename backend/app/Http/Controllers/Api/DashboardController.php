<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller;
use App\Models\Project;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function stats(Request $request)
    {
        $user = $request->user();

        $query = Project::query();

        // Regular users see only their projects
        if (!$user->isAdmin()) {
            $query->where('user_id', $user->id);
        }

        $total    = (clone $query)->count();
        $pending  = (clone $query)->where('status', 'pending')->count();
        $approved = (clone $query)->where('status', 'approved')->count();
        $rejected = (clone $query)->where('status', 'rejected')->count();

        return response()->json([
            'total'    => $total,
            'pending'  => $pending,
            'approved' => $approved,
            'rejected' => $rejected,
            'percentages' => [
                'pending'  => $total > 0 ? round(($pending / $total) * 100, 1) : 0,
                'approved' => $total > 0 ? round(($approved / $total) * 100, 1) : 0,
                'rejected' => $total > 0 ? round(($rejected / $total) * 100, 1) : 0,
            ],
        ]);
    }
}
