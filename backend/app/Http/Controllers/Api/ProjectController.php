<?php

namespace App\Http\Controllers\Api;

use Illuminate\Routing\Controller;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use App\Notifications\ProjectSubmittedNotification;
use App\Notifications\ProjectStatusNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class ProjectController extends Controller
{
    /**
     * List projects - users see their own, admins see all
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Project::with(['user', 'latestApproval.admin']);

        // Filter by role
        if (!$user->isAdmin()) {
            $query->where('user_id', $user->id);
        }

        // Filters
        if ($request->status) {
            $query->where('status', $request->status);
        }
        if ($request->submitter) {
            $query->whereHas('user', fn($q) => $q->where('name', 'like', "%{$request->submitter}%"));
        }

        $projects = $query->latest()->paginate(15);

        return ProjectResource::collection($projects);
    }

    /**
     * Admin sees all projects with bulk capability
     */
    public function adminIndex(Request $request)
    {
        $projects = Project::with(['user', 'latestApproval.admin'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->latest()
            ->paginate(15);

        return ProjectResource::collection($projects);
    }

    /**
     * Submit a new project
     */
    public function store(Request $request)
    {
        $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'required|string|min:20',
            'file'        => 'nullable|file|mimes:pdf,docx,zip|max:10240',
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('projects', 'public');
        }

        $project = Project::create([
            'user_id'     => $request->user()->id,
            'title'       => $request->title,
            'description' => $request->description,
            'file_path'   => $filePath,
            'status'      => 'pending',
        ]);

        // Send queued notification
        $request->user()->notify(new ProjectSubmittedNotification($project));

        return new ProjectResource($project->load('user'));
    }

    /**
     * Show single project
     */
    public function show(Request $request, $id)
    {
        $project = Project::with(['user', 'approvals.admin', 'auditLogs'])->findOrFail($id);

        // Policy: users can only see their own project
        if (!$request->user()->isAdmin() && $project->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return new ProjectResource($project);
    }

    /**
     * Approve a project using stored procedure
     */
    public function approve(Request $request, $id)
    {
        $project = Project::findOrFail($id);

        if ($project->status !== 'pending') {
            return response()->json(['message' => 'Project is not pending'], 422);
        }

        // Call MySQL stored procedure
        DB::select('CALL sp_approve_project(?, ?)', [$id, $request->user()->id]);

        // Create approval record
        $project->approvals()->create([
            'admin_id' => $request->user()->id,
            'action'   => 'approved',
            'reason'   => 'Project meets all requirements.',
        ]);

        $project->refresh();

        // Notify submitter
        $project->user->notify(new ProjectStatusNotification($project, 'approved'));

        return response()->json([
            'message' => 'Project approved successfully',
            'project' => new ProjectResource($project->load('user')),
        ]);
    }

    /**
     * Reject a project
     */
    public function reject(Request $request, $id)
    {
        $request->validate([
            'reason' => 'required|string|min:10',
        ]);

        $project = Project::findOrFail($id);

        if ($project->status !== 'pending') {
            return response()->json(['message' => 'Project is not pending'], 422);
        }

        $project->update(['status' => 'rejected']);

        // Create rejection record
        $project->approvals()->create([
            'admin_id' => $request->user()->id,
            'action'   => 'rejected',
            'reason'   => $request->reason,
        ]);

        // Log to audit
        $project->auditLogs()->create([
            'user_id'  => $request->user()->id,
            'action'   => 'project_rejected',
            'metadata' => ['reason' => $request->reason],
        ]);

        // Notify submitter
        $project->user->notify(new ProjectStatusNotification($project, 'rejected', $request->reason));

        return response()->json([
            'message' => 'Project rejected',
            'project' => new ProjectResource($project->load('user')),
        ]);
    }
}
