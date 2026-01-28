"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, Play, Loader2, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function Home() {
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    id: null,
    name: "",
  });
  const [testDialog, setTestDialog] = useState({
    open: false,
    automation: null,
  });
  const [testEmail, setTestEmail] = useState("");
  const [testRunning, setTestRunning] = useState(false);
  const [runningAutomationId, setRunningAutomationId] = useState(null);

  const { toast } = useToast();

  // fetch automations on mount
  useEffect(() => {
    fetchAutomations();
  }, []);

  // Function to fetch automations
  const fetchAutomations = async () => {
    try {
      const response = await fetch(`${API_URL}/automations`);
      if (!response.ok) {
        throw new Error("Failed to fetch automations");
      }
      const data = await response.json();
      setAutomations(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch error:", error);
      setAutomations([]);
      toast({
        title: "Error",
        description: "Failed to fetch automations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Function to handle deletion
  const handleDelete = async () => {
    try {
      const response = await fetch(
        `${API_URL}/automations/${deleteDialog.id}`,
        {
          method: "DELETE",
        },
      );

      if (response.ok) {
        toast({
          title: "Success",
          description: "Automation deleted successfully",
        });
        fetchAutomations();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete automation",
        variant: "destructive",
      });
    } finally {
      setDeleteDialog({ open: false, id: null, name: "" });
    }
  };

  // Function to handle test run
  const handleTestRun = async () => {
    if (!testDialog.automation) return;

    const automation = testDialog.automation; 

    // Close modal immediately
    setTestDialog({ open: false, automation: null });
    setTestEmail("");

    // Set running state for table icon
    setRunningAutomationId(automation.id);

    // Show toast immediately
    toast({
      title: "Automation Running",
      description: (
        <div className="flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Running your automation...
        </div>
      ),
      duration: 5000,
    });

    setTestRunning(true);
    try {
      const response = await fetch(
        `${API_URL}/automations/${automation.id}/test`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ testEmail: testEmail || undefined }),
        },
      );

      const result = await response.json();
      console.log(result);

      if (result?.success) {
        toast({
          title: "Test Run Completed",
          description: (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-700" />
              Automation executed successfully!
            </div>
          ),
          duration: 5000,
        });
      } else {
        toast({
          title: "Test Run Failed",
          description: result.error || "Failed to run test",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to run test",
        variant: "destructive",
      });
    } finally {
      setTestRunning(false);
      setRunningAutomationId(null); // reset table loader
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Automation Flow Builder
          </h1>
          <p className="text-slate-600">
            Create and manage your email automation workflows
          </p>
        </div>

        <Card className="border-slate-200 shadow-lg">
          <CardHeader className="bg-white border-b border-slate-100">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-2xl">Automations</CardTitle>
                <CardDescription>Manage your automation flows</CardDescription>
              </div>
              <Link href="/editor">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="mr-2 h-4 w-4" /> Create New
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              </div>
            ) : automations.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500 mb-4">
                  No automations yet. Create your first one!
                </p>
                <Link href="/editor">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">
                    <Plus className="mr-2 h-4 w-4" /> Create Automation
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="rounded-md border border-slate-200">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead className="font-semibold">Name</TableHead>
                      <TableHead className="font-semibold">
                        Recipients
                      </TableHead>
                      <TableHead className="font-semibold">Created</TableHead>
                      <TableHead className="font-semibold">Updated</TableHead>
                      <TableHead className="text-right font-semibold">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {automations.map((automation) => (
                      <TableRow
                        key={automation.id}
                        className="hover:bg-slate-50"
                      >
                        <TableCell className="font-medium">
                          {automation.name}
                        </TableCell>
                        <TableCell>
                          {automation.recipientEmails?.length > 0 ? (
                            automation.recipientEmails.join(", ")
                          ) : (
                            <span className="text-slate-400">
                              None configured
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {format(
                            new Date(automation.createdAt),
                            "MMM dd, yyyy",
                          )}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {format(
                            new Date(automation.updatedAt),
                            "MMM dd, yyyy",
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setTestDialog({ open: true, automation })
                              }
                              className={`hover:bg-green-50 hover:text-green-700 hover:border-green-300 ${
                                runningAutomationId === automation.id
                                  ? "cursor-wait"
                                  : ""
                              }`}
                              disabled={runningAutomationId === automation.id} // optional
                            >
                              {runningAutomationId === automation.id ? (
                                <Loader2 className="h-4 w-4 animate-spin text-green-800" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </Button>

                            <Link href={`/editor/${automation.id}`}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setDeleteDialog({
                                  open: true,
                                  id: automation.id,
                                  name: automation.name,
                                })
                              }
                              className="hover:bg-red-50 hover:text-red-700 hover:border-red-300"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Automation</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteDialog.name}"? This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setDeleteDialog({ open: false, id: null, name: "" })
              }
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Test Run Dialog */}
      <Dialog
        open={testDialog.open}
        onOpenChange={(open) => setTestDialog({ ...testDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Test Run Automation</DialogTitle>
            <DialogDescription>
              Run "{testDialog.automation?.name}" and send test emails.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {testDialog.automation?.recipientEmails?.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                <p className="text-sm text-blue-900 mb-1 font-medium">
                  Configured Recipients:
                </p>
                <p className="text-sm text-blue-700">
                  {testDialog.automation.recipientEmails.join(", ")}
                </p>
              </div>
            )}
            <div>
              <Label htmlFor="testEmail">Test Email (Optional)</Label>
              <Input
                id="testEmail"
                type="email"
                placeholder="test@example.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="mt-1"
              />
              <p className="text-xs text-slate-500 mt-1">
                {testDialog.automation?.recipientEmails?.length > 0
                  ? "Leave empty to use configured recipients"
                  : "Required - no recipients configured in automation"}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setTestDialog({ open: false, automation: null });
                setTestEmail("");
              }}
              disabled={testRunning}
            >
              Cancel
            </Button>
            <Button
              onClick={handleTestRun}
              disabled={testRunning}
              className="bg-green-600 hover:bg-green-700"
            >
              {testRunning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="mr-2 h-4 w-4" />
                  Run Test
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
