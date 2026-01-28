"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import ReactFlow, {
  addEdge,
  applyNodeChanges,  
  applyEdgeChanges,   
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Handle,
  Position,
} from "reactflow";

import "reactflow/dist/style.css";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Save,
  Plus,
  ArrowLeft,
  Mail,
  Clock,
  Play,
  Square,
  Loader2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Custom Node Components
const StartNode = ({ data }) => {
  return (
    <div className="px-6 py-4 shadow-lg rounded-lg bg-gradient-to-br from-green-500 to-green-600 border-2 border-green-400 text-white min-w-[120px]">
      <div className="flex items-center gap-2">
        <Play className="h-5 w-5" />
        <div className="font-bold text-lg">Start</div>
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

// End Node Component
const EndNode = ({ data }) => {
  return (
    <div className="px-6 py-4 shadow-lg rounded-lg bg-gradient-to-br from-red-500 to-red-600 border-2 border-red-400 text-white min-w-[120px]">
      <Handle type="target" position={Position.Top} />
      <div className="flex items-center gap-2">
        <Square className="h-5 w-5" />
        <div className="font-bold text-lg">End</div>
      </div>
    </div>
  );
};

// Action Node Component
const ActionNode = ({ data, id }) => {
  return (
    <div className="px-4 py-3 shadow-lg rounded-lg bg-white border-2 border-blue-400 min-w-[200px] max-w-[300px]">
      <Handle type="target" position={Position.Top} />
      <div className="flex items-center gap-2 mb-2 text-blue-700">
        <Mail className="h-4 w-4" />
        <div className="font-bold">Action: Send Email</div>
      </div>
      <div className="text-sm text-slate-600 break-words">
        {data.message ? (
          <div className="bg-slate-50 p-2 rounded border border-slate-200">
            {data.message.substring(0, 50)}
            {data.message.length > 50 ? "..." : ""}
          </div>
        ) : (
          <div className="text-slate-400 italic">No message set</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

// Delay Node Component
const DelayNode = ({ data, id }) => {
  const getDelayText = () => {
    if (data.type === "relative") {
      return `Wait ${data.value} ${data.unit}`;
    } else if (data.type === "specific") {
      return `Wait until ${new Date(data.datetime).toLocaleString()}`;
    }
    return "No delay configured";
  };

  return (
    <div className="px-4 py-3 shadow-lg rounded-lg bg-white border-2 border-purple-400 min-w-[200px]">
      <Handle type="target" position={Position.Top} />
      <div className="flex items-center gap-2 mb-2 text-purple-700">
        <Clock className="h-4 w-4" />
        <div className="font-bold">Delay</div>
      </div>
      <div className="text-sm text-slate-600">
        {data.type ? (
          <div className="bg-purple-50 p-2 rounded border border-purple-200">
            {getDelayText()}
          </div>
        ) : (
          <div className="text-slate-400 italic">No delay configured</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

const nodeTypes = {
  start: StartNode,
  end: EndNode,
  action: ActionNode,
  delay: DelayNode,
};
const initialNodes = [
  {
    id: "start-node",
    type: "start",
    position: { x: 250, y: 50 },
    data: {},
    draggable: true,
    deletable: false,
  },
  {
    id: "end-node",
    type: "end",
    position: { x: 250, y: 400 },
    data: {},
    draggable: true,
    deletable: false,
  },
];

const initialEdges = [
  {
    id: "start-end",
    source: "start-node",
    target: "end-node",
    type: "smoothstep",
    animated: true,
    markerEnd: { type: MarkerType.ArrowClosed },
  },
];

export default function FlowEditor() {
  const router = useRouter();
  const params = useParams();
  const automationId = params.id?.[0];
  const { toast } = useToast();

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [automationName, setAutomationName] = useState("");
  const [recipientEmails, setRecipientEmails] = useState("");
  const [loading, setLoading] = useState(false);
  const [saveDialog, setSaveDialog] = useState(false);

  // Node editing dialogs
  const [actionDialog, setActionDialog] = useState({
    open: false,
    nodeId: null,
    message: "",
  });
  const [delayDialog, setDelayDialog] = useState({
    open: false,
    nodeId: null,
    type: "relative",
    value: 1,
    unit: "minutes",
    datetime: "",
  });

  const nodeIdCounter = useRef(0);

  // Load automation if editing existing one
  useEffect(() => {
    if (automationId) {
      loadAutomation(automationId);
    }
  }, [automationId]);

  // Function to load automation data
  const loadAutomation = async (id) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/automations/${id}`);
      const data = await response.json();

      setAutomationName(data.name);
      setRecipientEmails(data.recipientEmails?.join(", ") || "");

      if (data.flowData?.nodes) {
        setNodes(data.flowData.nodes);
        setEdges(data.flowData.edges);

        // Update counter
        const maxId = Math.max(
          ...data.flowData.nodes
            .map((n) => parseInt(n.id.split("-")[1]) || 0)
            .filter((n) => !isNaN(n)),
        );
        nodeIdCounter.current = maxId + 1;
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load automation",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Handlers
  const onConnect = useCallback(
    (params) => {
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: "smoothstep",
            animated: true,
            markerEnd: { type: MarkerType.ArrowClosed },
          },
          eds,
        ),
      );
    },
    [setEdges],
  );

  // Function to add new node
const addNode = (type) => {
  const newNodeId = `node-${nodeIdCounter.current++}`;

  const yPosition = 150 + (nodes.length - 2) * 100;

  const newNode = {
    id: newNodeId,
    type: type,
    position: { x: 250, y: yPosition },
    data:
      type === "action"
        ? { message: "" }
        : { type: "relative", value: 1, unit: "minutes" },
  };

  // Update nodes using applyNodeChanges
  setNodes((nds) => applyNodeChanges([{ type: 'add', item: newNode }], nds));

  // Connect last node → new node, and new node → end-node
  setEdges((eds) =>
    addEdge(
      { id: `e-${nodes[nodes.length - 1]?.id || 'start'}-${newNodeId}`, source: nodes[nodes.length - 1]?.id || 'start', target: newNodeId, type: 'smoothstep', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
      addEdge(
        { id: `e-${newNodeId}-end`, source: newNodeId, target: 'end-node', type: 'smoothstep', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
        eds
      )
    )
  );

  // Open edit dialog
  if (type === 'action') {
    setActionDialog({ open: true, nodeId: newNodeId, message: "" });
  } else if (type === 'delay') {
    setDelayDialog({ open: true, nodeId: newNodeId, type: 'relative', value: 1, unit: 'minutes', datetime: '' });
  }
};




  // Function to handle node double click for editing
  const onNodeDoubleClick = (event, node) => {
    if (node.type === "action") {
      setActionDialog({
        open: true,
        nodeId: node.id,
        message: node.data.message || "",
      });
    } else if (node.type === "delay") {
      setDelayDialog({
        open: true,
        nodeId: node.id,
        type: node.data.type || "relative",
        value: node.data.value || 1,
        unit: node.data.unit || "minutes",
        datetime: node.data.datetime || "",
      });
    }
  };

  // Functions to save node edits
const saveActionNode = () => {
  setNodes((nds) =>
    nds.map((node) =>
      node.id === actionDialog.nodeId
        ? { ...node, data: { ...node.data, message: actionDialog.message } }
        : node
    )
  );
  setActionDialog({ open: false, nodeId: null, message: "" });
};



  // Function to save delay node edits
  const saveDelayNode = () => {
    const data =
      delayDialog.type === "relative"
        ? { type: "relative", value: delayDialog.value, unit: delayDialog.unit }
        : { type: "specific", datetime: delayDialog.datetime };

    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === delayDialog.nodeId) {
          return {
            ...node,
            data: { ...node.data, ...data },
          };
        }
        return node;
      }),
    );
    setDelayDialog({
      open: false,
      nodeId: null,
      type: "relative",
      value: 1,
      unit: "minutes",
      datetime: "",
    });
  };

  // Function to handle save automation
  const handleSave = async () => {
    // Validate action nodes before saving
    const invalidNodes = nodes.filter(
      (node) =>
        node.type === "action" &&
        (!node.data.message || node.data.message.trim() === ""),
    );

    if (invalidNodes.length > 0) {
      toast({
        title: "Validation Error",
        description: "All Action nodes must have a message before saving.",
        variant: "destructive",
      });
      return;
    }

    if (!automationName.trim()) {
      toast({
        title: "Error",
        description: "Please enter an automation name",
        variant: "destructive",
      });
      return;
    }

    const flowData = {
      nodes: nodes,
      edges: edges,
    };

    const emailArray = recipientEmails
      .split(",")
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    const payload = {
      name: automationName,
      flowData,
      recipientEmails: emailArray,
    };

    try {
      const url = automationId
        ? `${API_URL}/automations/${automationId}`
        : `${API_URL}/automations`;

      const method = automationId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: automationId
            ? "Automation updated successfully"
            : "Automation created successfully",
        });
        setSaveDialog(false);
        router.push("/");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save automation",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => router.push("/")}
              className="hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="h-6 w-px bg-slate-300" />
            <h1 className="text-xl font-bold text-slate-900">
              {automationName}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => addNode("action")}
              className="border-blue-300 text-blue-700 hover:bg-blue-50"
            >
              <Mail className="h-4 w-4 mr-2" />
              Add Action
            </Button>
            <Button
              variant="outline"
              onClick={() => addNode("delay")}
              className="border-purple-300 text-purple-700 hover:bg-purple-50"
            >
              <Clock className="h-4 w-4 mr-2" />
              Add Delay
            </Button>
            <Button
              onClick={() => setSaveDialog(true)}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
        </div>
      </div>

      {/* Flow Editor */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={onNodeDoubleClick}
          nodeTypes={nodeTypes}
          fitView
          className="bg-slate-50"
        >
          <Background color="#cbd5e1" gap={16} />
          <Controls className="bg-white border border-slate-200 rounded-lg shadow-lg" />
          <MiniMap
            nodeColor={(node) => {
              switch (node.type) {
                case "start":
                  return "#22c55e";
                case "end":
                  return "#ef4444";
                case "action":
                  return "#3b82f6";
                case "delay":
                  return "#a855f7";
                default:
                  return "#64748b";
              }
            }}
            className="bg-white border border-slate-200 rounded-lg shadow-lg"
          />
        </ReactFlow>
      </div>

      {/* Save Dialog */}
      <Dialog open={saveDialog} onOpenChange={setSaveDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Save Automation</DialogTitle>
            <DialogDescription>
              Configure your automation settings before saving.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name">Automation Name *</Label>
              <Input
                id="name"
                value={automationName}
                onChange={(e) => setAutomationName(e.target.value)}
                placeholder="My Email Automation"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="recipients">Recipient Emails (Optional)</Label>
              <Input
                id="recipients"
                value={recipientEmails}
                onChange={(e) => setRecipientEmails(e.target.value)}
                placeholder="email1@example.com, email2@example.com"
                className="mt-1"
              />
              <p className="text-xs text-slate-500 mt-1">
                Comma-separated. Can be overridden during test run.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Automation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action Node Edit Dialog */}
      <Dialog
        open={actionDialog.open}
        onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure Action Node</DialogTitle>
            <DialogDescription>
              Set the email message content for this action.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="message">Email Message</Label>
            <Textarea
              id="message"
              value={actionDialog.message}
              onChange={(e) =>
                setActionDialog({ ...actionDialog, message: e.target.value })
              }
              placeholder="Enter your email message here..."
              rows={6}
              className="mt-1"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setActionDialog({ open: false, nodeId: null, message: "" })
              }
            >
              Cancel
            </Button>
            <Button
              onClick={saveActionNode}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delay Node Edit Dialog */}
      <Dialog
        open={delayDialog.open}
        onOpenChange={(open) => setDelayDialog({ ...delayDialog, open })}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure Delay Node</DialogTitle>
            <DialogDescription>
              Set how long to wait before continuing to the next step.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Delay Type</Label>
              <Select
                value={delayDialog.type}
                onValueChange={(value) =>
                  setDelayDialog({ ...delayDialog, type: value })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="relative">Relative Delay</SelectItem>
                  <SelectItem value="specific">Specific Date & Time</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {delayDialog.type === "relative" ? (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="value">Value</Label>
                  <Input
                    id="value"
                    type="number"
                    min="1"
                    value={delayDialog.value}
                    onChange={(e) =>
                      setDelayDialog({
                        ...delayDialog,
                        value: parseInt(e.target.value) || 1,
                      })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="unit">Unit</Label>
                  <Select
                    value={delayDialog.unit}
                    onValueChange={(value) =>
                      setDelayDialog({ ...delayDialog, unit: value })
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Minutes</SelectItem>
                      <SelectItem value="hours">Hours</SelectItem>
                      <SelectItem value="days">Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div>
                <Label htmlFor="datetime">Date & Time</Label>
                <Input
                  id="datetime"
                  type="datetime-local"
                  value={delayDialog.datetime}
                  onChange={(e) =>
                    setDelayDialog({ ...delayDialog, datetime: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                setDelayDialog({
                  open: false,
                  nodeId: null,
                  type: "relative",
                  value: 1,
                  unit: "minutes",
                  datetime: "",
                })
              }
            >
              Cancel
            </Button>
            <Button
              onClick={saveDelayNode}
              className="bg-purple-600 hover:bg-purple-700"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
