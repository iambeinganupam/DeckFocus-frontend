'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import NextLink from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { api } from '@/lib/api';
import { Submission, TeamMember } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { formatBytes } from '@/lib/utils';
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Send,
  Loader2,
  Plus,
  Trash2,
  Check,
  Code2,
  ExternalLink,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  ChevronDown,
  Github,
  Globe,
  AlertCircle,
  FileText,
  Users,
  CheckCircle2,
  SlidersHorizontal,
  CreditCard,
  Trophy,
  UploadCloud,
  Video,
  FileCheck,
  Lightbulb,
  Layers,
  Archive,
  RefreshCw,
} from 'lucide-react';

const SUBMISSION_TYPES = [
  {
    id: 'Idea / Concept',
    label: 'Idea / Concept',
    description: 'Early concept, problem validation and market thesis',
  },
  {
    id: 'Active Project',
    label: 'Active Project',
    description: 'Working prototype, traction and implementation',
  },
  {
    id: 'Pitch Deck',
    label: 'Pitch Deck',
    description: 'Presentation focused on business/product storytelling',
  },
  {
    id: 'Final Project',
    label: 'Final Project',
    description: 'Completed project ready for evaluation and feedback',
  },
  {
    id: 'Research / Prototype',
    label: 'Research / Prototype',
    description: 'Experimental, deep-tech or research-oriented project',
  },
];

const SUBMISSION_CATEGORIES = [
  {
    id: 'PPT',
    label: 'Presentation',
    sublabel: 'PPT / PPTX / PDF',
    icon: FileText,
  },
  {
    id: 'Codebase',
    label: 'Codebase',
    sublabel: 'Source Code / ZIP',
    icon: Code2,
  },
  {
    id: 'Demo',
    label: 'Live Demo',
    sublabel: 'Web / App Link',
    icon: Globe,
  },
  {
    id: 'Idea Validation',
    label: 'Idea Validation',
    sublabel: 'Concept Viability',
    icon: Sparkles,
  },
];

const DEVELOPMENT_STAGES = [
  'Idea / Concept',
  'Prototype',
  'MVP (Minimum Viable Product)',
  'Beta / Live in Testing',
  'Production / Scaling',
];

const VALIDATION_CRITERIA_OPTIONS = [
  'Problem Statement',
  'Target Audience',
  'Market Potential',
  'Business Model',
  'Competition',
  'Product-Market Fit',
  'Overall Idea',
];

const REVIEW_PREFERENCE_AREAS = [
  'Presentation Quality',
  'UI/UX',
  'Technical Implementation',
  'Code Quality',
  'Business Model',
  'Problem Validation',
  'Market Potential',
  'Innovation',
  'Pitch / Storytelling',
  'Overall Project',
];

const POPULAR_HACKATHONS = [
  'Smart India Hackathon 2026',
  'Google Solution Challenge',
  'Envisage',
  'ETHIndia / Web3 Hackathon',
  'Not associated with a hackathon',
];

const STEPS = [
  { id: 1, title: 'Project Info', subtitle: 'Title & Hackathon' },
  { id: 2, title: 'Team Members', subtitle: 'Leader & Roster' },
  { id: 3, title: 'Type & Categories', subtitle: 'Format & Validation' },
  { id: 4, title: 'Description & Files', subtitle: 'Objectives & Deliverables' },
  { id: 5, title: 'Review & Submit', subtitle: 'Preferences & Terms' },
];

export default function CreateSubmissionPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { success, error } = useToast();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [slideDirection, setSlideDirection] = useState<number>(1);

  // Step 1: Project Details
  const [title, setTitle] = useState('');
  const [hackathonName, setHackathonName] = useState('');

  // Step 2: Team Members
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    {
      name: user?.name || '',
      email: user?.email || '',
      mobile: '',
      role: 'Team Leader',
      is_leader: true,
    },
  ]);

  useEffect(() => {
    if (user && teamMembers.length > 0 && teamMembers[0].is_leader) {
      if (!teamMembers[0].name || !teamMembers[0].email) {
        setTeamMembers((prev) => [
          {
            ...prev[0],
            name: prev[0].name || user.name || '',
            email: prev[0].email || user.email || '',
          },
          ...prev.slice(1),
        ]);
      }
    }
  }, [user]);

  // Step 3: Submission Type & Category
  const [submissionType, setSubmissionType] = useState('Active Project');
  const [categories, setCategories] = useState<string[]>(['PPT']);
  const [ideaValidationRequired, setIdeaValidationRequired] = useState(false);
  const [validationCriteria, setValidationCriteria] = useState<string[]>([
    'Problem Statement',
    'Product-Market Fit',
  ]);
  const [validationNotes, setValidationNotes] = useState('');

  // Step 4: Description & Structured Details & Deliverables
  const [description, setDescription] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [currentStage, setCurrentStage] = useState('MVP (Minimum Viable Product)');
  const [problemStatement, setProblemStatement] = useState('');
  const [keyInnovation, setKeyInnovation] = useState('');

  const [demoUrl, setDemoUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Step 5: Review Preferences & Payment Model
  const [reviewAreas, setReviewAreas] = useState<string[]>([
    'Presentation Quality',
    'UI/UX',
    'Technical Implementation',
  ]);
  const [paymentModel, setPaymentModel] = useState<'PREPAID' | 'POSTPAID'>('PREPAID');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});

  const toggleCategory = (catId: string) => {
    setCategories((prev) => {
      const exists = prev.includes(catId);
      const updated = exists ? prev.filter((c) => c !== catId) : [...prev, catId];

      if (catId === 'Idea Validation') {
        setIdeaValidationRequired(!exists);
      }
      return updated;
    });
  };

  const handleToggleIdeaValidation = (enabled: boolean) => {
    setIdeaValidationRequired(enabled);
    if (enabled && !categories.includes('Idea Validation')) {
      setCategories((prev) => [...prev, 'Idea Validation']);
    } else if (!enabled && categories.includes('Idea Validation')) {
      setCategories((prev) => prev.filter((c) => c !== 'Idea Validation'));
    }
  };

  const toggleCriteria = (item: string) => {
    setValidationCriteria((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  };

  const toggleReviewArea = (area: string) => {
    setReviewAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const addTeamMember = () => {
    setTeamMembers((prev) => [
      ...prev,
      {
        name: '',
        email: '',
        mobile: '',
        role: `Member ${prev.length + 1}`,
        is_leader: false,
      },
    ]);
  };

  const removeTeamMember = (index: number) => {
    if (index === 0) return;
    setTeamMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const updateTeamMember = (
    index: number,
    field: keyof TeamMember,
    value: string
  ) => {
    setTeamMembers((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const isValidUrl = (urlStr: string) => {
    if (!urlStr.trim()) return true;
    try {
      const parsed = new URL(urlStr.trim());
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      addUploadedFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addUploadedFiles(Array.from(e.target.files));
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const addUploadedFiles = (newFiles: File[]) => {
    const valid = newFiles.filter((file) => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      return ext === 'ppt' || ext === 'pptx' || ext === 'pdf' || ext === 'zip';
    });
    if (valid.length === 0) {
      error('Please upload a valid PPT, PPTX, PDF, or ZIP file.');
      return;
    }
    setFiles((prev) => [...prev, ...valid].slice(0, 5));
  };

  const removeUploadedFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validateStep = (stepNumber: number): boolean => {
    const errors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!title.trim() || title.trim().length < 3) {
        errors.title = 'Project title must be at least 3 characters long.';
      }
      if (!hackathonName.trim()) {
        errors.hackathonName = 'Hackathon name is required.';
      }
    }

    if (stepNumber === 2) {
      const emailSet = new Set<string>();
      teamMembers.forEach((member, idx) => {
        if (!member.name.trim()) {
          errors[`team_${idx}_name`] = `Member ${idx + 1} name is required.`;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!member.email.trim() || !emailRegex.test(member.email.trim())) {
          errors[`team_${idx}_email`] = `Valid email required for Member ${idx + 1}.`;
        } else {
          const lowerEmail = member.email.trim().toLowerCase();
          if (emailSet.has(lowerEmail)) {
            errors[`team_${idx}_email`] = `Duplicate email found for Member ${idx + 1}.`;
          } else {
            emailSet.add(lowerEmail);
          }
        }
        if (!member.mobile.trim() || member.mobile.trim().length < 8) {
          errors[`team_${idx}_mobile`] = `Valid mobile required for Member ${idx + 1}.`;
        }
      });
    }

    if (stepNumber === 3) {
      if (categories.length === 0) {
        errors.categories = 'Please select at least one submission category.';
      }
    }

    if (stepNumber === 4) {
      if (!description.trim() || description.trim().length < 10) {
        errors.description = 'Please provide a project description (minimum 10 characters).';
      }
      if (demoUrl.trim() && !isValidUrl(demoUrl)) {
        errors.demoUrl = 'Please enter a valid URL including http:// or https://';
      }
      if (githubUrl.trim() && !isValidUrl(githubUrl)) {
        errors.githubUrl = 'Please enter a valid GitHub repository URL';
      }
      if (videoUrl.trim() && !isValidUrl(videoUrl)) {
        errors.videoUrl = 'Please enter a valid video demo URL';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (!validateStep(currentStep)) {
      error('Please fill in all required fields before proceeding.');
      return;
    }
    setSlideDirection(1);
    setCurrentStep((prev) => Math.min(5, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setSlideDirection(-1);
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToStep = (targetStep: number) => {
    if (targetStep > currentStep) {
      if (!validateStep(currentStep)) {
        error('Please complete the current section first.');
        return;
      }
    }
    setSlideDirection(targetStep > currentStep ? 1 : -1);
    setCurrentStep(targetStep);
  };

  const handleSubmit = async (submitForReview: boolean) => {
    let hasError = false;
    for (let s = 1; s <= 4; s++) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        hasError = true;
        break;
      }
    }

    if (hasError) {
      error('Please complete all required information.');
      return;
    }

    setIsSubmitting(true);

    try {
      setLoadingText('Saving project submission...');

      const structuredObjectives = JSON.stringify({
        targetAudience: targetAudience.trim(),
        currentStage: currentStage.trim(),
        problemStatement: problemStatement.trim(),
        keyInnovation: keyInnovation.trim(),
        videoUrl: videoUrl.trim(),
      });

      const payload = {
        title: title.trim(),
        hackathon_name: hackathonName.trim(),
        description: description.trim(),
        objectives: structuredObjectives,
        submission_type: submissionType,
        submission_categories: categories,
        idea_validation_required: ideaValidationRequired,
        idea_validation_criteria: ideaValidationRequired ? validationCriteria : [],
        idea_validation_notes: ideaValidationRequired ? validationNotes.trim() : null,
        team_members: teamMembers,
        demo_url: demoUrl.trim() || null,
        github_url: githubUrl.trim() || null,
        review_areas: reviewAreas,
        payment_model: paymentModel,
      };

      const submission = await api.post<Submission>('/submissions', payload);

      if (files.length > 0) {
        setLoadingText(`Uploading ${files.length} file(s)...`);
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const formData = new FormData();
          formData.append('file', file);
          await api.post(`/submission-files/${submission.id}`, formData);
        }
      }

      if (submitForReview) {
        setLoadingText('Submitting project for expert review...');
        await api.post(`/submissions/${submission.id}/submit`, {});
        success('Project submitted successfully for expert review!');
      } else {
        success('Submission draft saved successfully!');
      }

      router.push(`/submissions/${submission.id}`);
    } catch (err: any) {
      error(err.message || 'Failed to process submission');
      setIsSubmitting(false);
      setLoadingText('');
    }
  };

  const selectedTypeObj = SUBMISSION_TYPES.find((t) => t.id === submissionType);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 40 : -40,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 40 : -40,
      opacity: 0,
    }),
  };

  const charCountColor = useMemo(() => {
    if (description.length > 950) return 'text-rose-500 font-bold';
    if (description.length >= 800) return 'text-amber-500 font-semibold';
    return 'text-slate-400';
  }, [description.length]);

  return (
    <AuthGuard>
      <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col">
          {/* Topbar Header */}
          <header className="px-6 sm:px-8 py-5 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <NextLink
                href="/submissions"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </NextLink>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                  New Project Submission
                </h1>
                <p className="text-xs text-slate-500 hidden sm:block">
                  Step {currentStep} of 5 &bull; {STEPS[currentStep - 1]?.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save Draft</span>
            </button>
          </header>

          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
            {/* Desktop Stepper */}
            <div className="hidden sm:block p-2.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 overflow-x-auto">
              <div className="flex items-center justify-between gap-1.5 min-w-[620px]">
                {STEPS.map((step, idx) => {
                  const isCurrent = currentStep === step.id;
                  const isCompleted = currentStep > step.id;
                  return (
                    <React.Fragment key={step.id}>
                      <button
                        type="button"
                        onClick={() => handleJumpToStep(step.id)}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left flex-1 min-w-0 ${
                          isCurrent
                            ? 'bg-indigo-50 border border-indigo-200 shadow-sm text-indigo-900'
                            : isCompleted
                            ? 'text-slate-700 hover:bg-slate-50'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                            isCurrent
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : isCompleted
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-400 border border-slate-200'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : step.id}
                        </div>
                        <div className="min-w-0 leading-tight">
                          <div
                            className={`text-xs font-bold truncate ${
                              isCurrent
                                ? 'text-indigo-900'
                                : isCompleted
                                ? 'text-slate-800'
                                : 'text-slate-400'
                            }`}
                          >
                            {step.title}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate hidden lg:block">
                            {step.subtitle}
                          </div>
                        </div>
                      </button>
                      {idx < STEPS.length - 1 && (
                        <div
                          className={`w-4 h-0.5 shrink-0 rounded transition-colors ${
                            currentStep > idx + 1 ? 'bg-emerald-400' : 'bg-slate-200'
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Mobile Stepper Bar */}
            <div className="sm:hidden p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-indigo-600">
                  STEP {currentStep} OF 5
                </span>
                <span className="font-bold text-slate-900">
                  {STEPS[currentStep - 1]?.title}
                </span>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(currentStep / 5) * 100}%` }}
                />
              </div>
            </div>

            {/* Multi-Step Horizontal Form Container */}
            <div className="relative overflow-hidden min-h-[460px]">
              <AnimatePresence mode="wait" custom={slideDirection}>
                {/* STEP 1: PROJECT INFORMATION */}
                {currentStep === 1 && (
                  <motion.section
                    key="step-1"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="max-w-4xl mx-auto p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
                  >
                    <div className="border-b border-slate-100 pb-4">
                      <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        <span>1. Project Information</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Core identity and hackathon affiliation for your project.
                      </p>
                    </div>

                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="title"
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                        >
                          Project / Deck Title *
                        </label>
                        <input
                          id="title"
                          type="text"
                          required
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="e.g. AI-Powered Healthcare Diagnostics"
                          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition ${
                            validationErrors.title ? 'border-rose-400 ring-1 ring-rose-400' : 'border-slate-200/90'
                          }`}
                        />
                        {validationErrors.title && (
                          <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{validationErrors.title}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="hackathon"
                          className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                        >
                          Hackathon Name *
                        </label>
                        <input
                          id="hackathon"
                          type="text"
                          required
                          value={hackathonName}
                          onChange={(e) => setHackathonName(e.target.value)}
                          placeholder="e.g. Smart India Hackathon 2026"
                          className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition ${
                            validationErrors.hackathonName ? 'border-rose-400 ring-1 ring-rose-400' : 'border-slate-200/90'
                          }`}
                        />
                        {validationErrors.hackathonName && (
                          <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{validationErrors.hackathonName}</span>
                          </p>
                        )}

                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-slate-400 font-medium mr-1">Suggestions:</span>
                          {POPULAR_HACKATHONS.map((h) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => setHackathonName(h)}
                              className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                                hackathonName === h
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold shadow-xs'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                              }`}
                            >
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
                      >
                        <span>Save & Next: Team Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.section>
                )}

                {/* STEP 2: TEAM MEMBERS */}
                {currentStep === 2 && (
                  <motion.section
                    key="step-2"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="max-w-4xl mx-auto p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
                  >
                    <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                      <div>
                        <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                          <Users className="w-4 h-4 text-indigo-600" />
                          <span>2. Team Members</span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Add all team members collaborating on this project.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={addTeamMember}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Team Member</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {teamMembers.map((member, idx) => (
                        <div
                          key={idx}
                          className="p-4 sm:p-5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-4 relative"
                        >
                          <div className="flex items-center justify-between border-b border-slate-200/60 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-900">
                                Team Member {idx + 1}
                              </span>
                              {idx === 0 ? (
                                <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                                  Leader (YOU)
                                </span>
                              ) : (
                                <span className="text-[10px] uppercase font-bold text-slate-400">
                                  Contributor
                                </span>
                              )}
                            </div>
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => removeTeamMember(idx)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Remove team member"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                                Full Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={member.name}
                                onChange={(e) =>
                                  updateTeamMember(idx, 'name', e.target.value)
                                }
                                placeholder="e.g. Rahul Sharma"
                                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                                Email *
                              </label>
                              <input
                                type="email"
                                required
                                value={member.email}
                                onChange={(e) =>
                                  updateTeamMember(idx, 'email', e.target.value)
                                }
                                placeholder="e.g. rahul@example.com"
                                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                              />
                            </div>

                            <div>
                              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                                Mobile Number *
                              </label>
                              <input
                                type="tel"
                                required
                                value={member.mobile}
                                onChange={(e) =>
                                  updateTeamMember(idx, 'mobile', e.target.value)
                                }
                                placeholder="e.g. +91 9876543210"
                                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
                      >
                        <span>Save & Next: Format & Categories</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.section>
                )}

                {/* STEP 3: SUBMISSION TYPE & CATEGORIES */}
                {currentStep === 3 && (
                  <motion.section
                    key="step-3"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="max-w-4xl mx-auto p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6"
                  >
                    <div className="border-b border-slate-100 pb-4">
                      <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                        <span>3. Submission Type & Deliverable Category</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Define what stage your project is in, and what deliverables need evaluation.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="submissionType"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                      >
                        Submission Type *
                      </label>
                      <div className="relative">
                        <select
                          id="submissionType"
                          value={submissionType}
                          onChange={(e) => setSubmissionType(e.target.value)}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition appearance-none cursor-pointer"
                        >
                          {SUBMISSION_TYPES.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                      {selectedTypeObj && (
                        <p className="text-xs text-indigo-700 bg-indigo-50 px-3.5 py-2 rounded-lg border border-indigo-100">
                          ℹ️ <span className="font-semibold">{selectedTypeObj.label}:</span> {selectedTypeObj.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2 pt-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Submission Category (Select deliverables to evaluate) *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {SUBMISSION_CATEGORIES.map((cat) => {
                          const Icon = cat.icon;
                          const isSelected = categories.includes(cat.id);
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleCategory(cat.id)}
                              className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                                isSelected
                                  ? 'bg-indigo-50/70 border-indigo-300 text-indigo-900 shadow-sm'
                                  : 'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-600'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-3">
                                <div
                                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                                    isSelected
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-white border border-slate-200 text-slate-500'
                                  }`}
                                >
                                  <Icon className="w-4 h-4" />
                                </div>
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                    isSelected
                                      ? 'border-indigo-600 bg-indigo-600 text-white'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 text-white" />}
                                </div>
                              </div>
                              <div>
                                <div className="text-sm font-bold text-slate-900">
                                  {cat.label}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {cat.sublabel}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-indigo-600" />
                            <span>Idea & Concept Validation</span>
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Do you want expert validation on your idea, thesis and market potential?
                          </p>
                        </div>

                        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleIdeaValidation(false)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                              !ideaValidationRequired
                                ? 'bg-slate-100 text-slate-900 font-bold'
                                : 'text-slate-400 hover:text-slate-600'
                            }`}
                          >
                            No
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleIdeaValidation(true)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                              ideaValidationRequired
                                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                                : 'text-slate-400 hover:text-slate-600'
                            }`}
                          >
                            Yes
                          </button>
                        </div>
                      </div>

                      {ideaValidationRequired && (
                        <div className="space-y-4 pt-3 border-t border-slate-200">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                              What do you want validated?
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {VALIDATION_CRITERIA_OPTIONS.map((item) => {
                                const isChecked = validationCriteria.includes(item);
                                return (
                                  <button
                                    key={item}
                                    type="button"
                                    onClick={() => toggleCriteria(item)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                                      isChecked
                                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xs'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                    }`}
                                  >
                                    <div
                                      className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                        isChecked
                                          ? 'bg-indigo-600 border-indigo-600 text-white'
                                          : 'border-slate-300'
                                      }`}
                                    >
                                      {isChecked && <Check className="w-2.5 h-2.5" />}
                                    </div>
                                    <span>{item}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="validationNotes"
                              className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                            >
                              Tell us what you are uncertain about
                            </label>
                            <textarea
                              id="validationNotes"
                              rows={3}
                              value={validationNotes}
                              onChange={(e) => setValidationNotes(e.target.value)}
                              placeholder="e.g. We want to know whether this problem is strong enough for our target audience, or if there are direct competitors we overlooked..."
                              className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handlePrevStep}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
                      >
                        <span>Save & Next: Description & Deliverables</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.section>
                )}

                {/* STEP 4: DESCRIPTION & DELIVERABLES (2-COL) */}
                {currentStep === 4 && (
                  <motion.section
                    key="step-4"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                  >
                    {/* LEFT COLUMN */}
                    <div className="lg:col-span-8 space-y-6">
                      {/* CARD 1: Description */}
                      <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4 relative">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                              <FileText className="w-4 h-4 text-indigo-600" />
                              <span>Project Description & Objectives</span>
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Tell reviewers what you are building, who it is for, and why it matters.
                            </p>
                          </div>
                          {description.trim().length >= 10 && (
                            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                              <Check className="w-3 h-3" />
                              <span>Looks good</span>
                            </span>
                          )}
                        </div>

                        {/* Helper Panel */}
                        <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 text-[11px] text-slate-700">
                          <p className="font-bold text-indigo-900 mb-1">
                            A strong description should cover:
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600">
                            <span className="flex items-center gap-1">
                              <span className="text-indigo-600 font-bold">✓</span> Problem being solved
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="text-indigo-600 font-bold">✓</span> Target users
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="text-indigo-600 font-bold">✓</span> Your solution
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="text-indigo-600 font-bold">✓</span> Key differentiator
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="text-indigo-600 font-bold">✓</span> Development stage
                            </span>
                          </div>
                        </div>

                        {/* Textarea with in-box counter */}
                        <div className="relative">
                          <textarea
                            id="description"
                            rows={6}
                            maxLength={1000}
                            required
                            value={description}
                            onChange={(e) => {
                              setDescription(e.target.value);
                              setTouchedFields((prev) => ({ ...prev, description: true }));
                            }}
                            placeholder="Example: We are building an AI-powered healthcare platform that assists radiologists in early-stage lung anomaly detection. Explain the problem, your solution, target users, competitive edge and current traction..."
                            className={`w-full p-4 pb-9 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed transition ${
                              touchedFields.description && validationErrors.description
                                ? 'border-rose-400 ring-1 ring-rose-400'
                                : 'border-slate-200'
                            }`}
                          />
                          <div className="absolute right-3.5 bottom-2.5 pointer-events-none text-xs font-mono">
                            <span className={charCountColor}>{description.length}</span>
                            <span className="text-slate-400"> / 1000</span>
                          </div>
                        </div>
                      </div>

                      {/* CARD 2: Structured Highlights */}
                      <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4">
                        <div className="border-b border-slate-100 pb-2.5">
                          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                            <Layers className="w-4 h-4 text-indigo-600" />
                            <span>Structured Project Highlights</span>
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Key dimensions to help reviewers quickly evaluate scope and fit.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Target Audience
                            </label>
                            <input
                              type="text"
                              value={targetAudience}
                              onChange={(e) => setTargetAudience(e.target.value)}
                              placeholder="e.g. Students, developers, healthcare clinics..."
                              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Current Development Stage
                            </label>
                            <div className="relative">
                              <select
                                value={currentStage}
                                onChange={(e) => setCurrentStage(e.target.value)}
                                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition appearance-none cursor-pointer"
                              >
                                {DEVELOPMENT_STAGES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Problem Statement (Brief)
                            </label>
                            <textarea
                              rows={2}
                              value={problemStatement}
                              onChange={(e) => setProblemStatement(e.target.value)}
                              placeholder="What is the core friction or inefficiency you solve?"
                              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Key Innovation / Advantage
                            </label>
                            <textarea
                              rows={2}
                              value={keyInnovation}
                              onChange={(e) => setKeyInnovation(e.target.value)}
                              placeholder="What makes your approach uniquely defensible or faster?"
                              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                            />
                          </div>
                        </div>
                      </div>

                      {/* CARD 3: Project Links */}
                      <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4">
                        <div className="border-b border-slate-100 pb-2.5">
                          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                            <Globe className="w-4 h-4 text-indigo-600" />
                            <span>Project Links</span>
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Provide live demo URLs, public code repositories, or video walkthroughs.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Live Demo URL
                            </label>
                            <div className="relative">
                              <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="url"
                                value={demoUrl}
                                onChange={(e) => setDemoUrl(e.target.value)}
                                placeholder="https://your-app.com"
                                className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                              />
                              {demoUrl.trim() && (
                                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                                  {isValidUrl(demoUrl) ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Repository URL
                            </label>
                            <div className="relative">
                              <Github className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="url"
                                value={githubUrl}
                                onChange={(e) => setGithubUrl(e.target.value)}
                                placeholder="https://github.com/org/repo"
                                className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                              />
                              {githubUrl.trim() && (
                                <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                                  {isValidUrl(githubUrl) ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                                  ) : (
                                    <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                              Video Demo / Loom
                            </label>
                            <div className="relative">
                              <Video className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                type="url"
                                value={videoUrl}
                                onChange={(e) => setVideoUrl(e.target.value)}
                                placeholder="https://youtube.com/..."
                                className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs transition"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* CARD 4: Presentation Deck Upload */}
                      <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                              <FileCheck className="w-4 h-4 text-indigo-600" />
                              <span>Presentation Deck & Documentation</span>
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Upload pitch deck or documentation (PPT, PPTX, PDF, ZIP &bull; Max 20MB).
                            </p>
                          </div>
                          {files.length > 0 && (
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100">
                              {files.length} attached
                            </span>
                          )}
                        </div>

                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".ppt,.pptx,.pdf,.zip"
                          onChange={handleFileInputChange}
                          className="hidden"
                        />

                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragOver(true);
                          }}
                          onDragLeave={() => setIsDragOver(false)}
                          onDrop={handleFileDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-200 ${
                            isDragOver
                              ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
                              : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/20'
                          }`}
                        >
                          <div className="flex items-center justify-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                              <UploadCloud className="w-5 h-5" />
                            </div>
                            <div className="text-left min-w-0">
                              <p className="text-xs font-bold text-slate-800">
                                Drag & drop your deck here, or <span className="text-indigo-600 underline">browse files</span>
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Supports PPT, PPTX, PDF, ZIP (up to 20MB each)
                              </p>
                            </div>
                          </div>
                        </div>

                        {files.length > 0 && (
                          <div className="space-y-2 pt-1">
                            {files.map((file, idx) => {
                              const isZip = file.name.endsWith('.zip');
                              return (
                                <motion.div
                                  key={`${file.name}-${idx}`}
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                                      {isZip ? <Archive className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-slate-800 truncate">
                                        {file.name}
                                      </p>
                                      <p className="text-[10px] text-slate-500">
                                        {formatBytes(file.size)} &bull; Ready for upload
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        fileInputRef.current?.click();
                                      }}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
                                      title="Replace file"
                                    >
                                      <RefreshCw className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        removeUploadedFile(idx);
                                      }}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                      title="Remove file"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Step 4 Footer */}
                      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition"
                        >
                          <span>Save & Next: Review & Payment</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
                      {/* Submission Checklist */}
                      <div className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-4">
                        <div className="border-b border-slate-100 pb-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                              Submission Checklist
                            </span>
                            <span className="text-xs font-bold text-indigo-600">
                              80% Completed
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                            <div className="bg-indigo-600 h-full rounded-full w-[80%]" />
                          </div>
                        </div>

                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="flex items-center gap-2 min-w-0">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="text-slate-800 font-medium truncate">Project Information</span>
                            </div>
                            <span className="text-[10px] text-emerald-600 font-bold uppercase">Done</span>
                          </div>

                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="flex items-center gap-2 min-w-0">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="text-slate-800 font-medium truncate">
                                Team Members ({teamMembers.length})
                              </span>
                            </div>
                            <span className="text-[10px] text-emerald-600 font-bold uppercase">Done</span>
                          </div>

                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="flex items-center gap-2 min-w-0">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span className="text-slate-800 font-medium truncate">Deliverables Format</span>
                            </div>
                            <span className="text-[10px] text-emerald-600 font-bold uppercase">Done</span>
                          </div>

                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="flex items-center gap-2 min-w-0">
                              {description.trim().length >= 10 ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : (
                                <div className="w-3.5 h-3.5 rounded-full border border-amber-500 shrink-0" />
                              )}
                              <span className="text-slate-800 font-medium truncate">Project Description</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold uppercase ${
                                description.trim().length >= 10 ? 'text-emerald-600' : 'text-amber-600'
                              }`}
                            >
                              {description.trim().length >= 10 ? 'Added' : 'Required'}
                            </span>
                          </div>

                          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                            <div className="flex items-center gap-2 min-w-0">
                              {files.length > 0 ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : (
                                <div className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                              )}
                              <span className="text-slate-800 font-medium truncate">Presentation Deck</span>
                            </div>
                            <span
                              className={`text-[10px] font-bold uppercase ${
                                files.length > 0 ? 'text-emerald-600' : 'text-slate-400'
                              }`}
                            >
                              {files.length > 0 ? 'Attached' : 'Recommended'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Submission Tips */}
                      <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-100 shadow-sm space-y-3">
                        <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                          <Lightbulb className="w-4 h-4 text-amber-500" />
                          <span>Submission Tips</span>
                        </div>
                        <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
                          <li className="flex items-start gap-1.5">
                            <span className="text-indigo-600 font-bold">&bull;</span>
                            <span>Keep your description concise & focus on the core problem.</span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="text-indigo-600 font-bold">&bull;</span>
                            <span>Clearly explain your unfair competitive advantage.</span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="text-indigo-600 font-bold">&bull;</span>
                            <span>Add a working demo or Loom video for higher review accuracy.</span>
                          </li>
                          <li className="flex items-start gap-1.5">
                            <span className="text-indigo-600 font-bold">&bull;</span>
                            <span>Upload the latest presentation deck before final submission.</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </motion.section>
                )}

                {/* STEP 5: REVIEW PREFERENCES, PAYMENT & SUMMARY */}
                {currentStep === 5 && (
                  <motion.section
                    key="step-5"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className="max-w-4xl mx-auto space-y-6"
                  >
                    {/* Review Preferences & Payment Model Box */}
                    <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-100 space-y-6">
                      <div className="border-b border-slate-100 pb-4">
                        <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-indigo-600" />
                          <span>5. Review Preferences & Payment Model</span>
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Select target focus areas for the expert evaluator and select your payment terms.
                        </p>
                      </div>

                      {/* Review Focus Areas */}
                      <div className="space-y-2.5">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          What would you like the expert to review?
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {REVIEW_PREFERENCE_AREAS.map((area) => {
                            const isSelected = reviewAreas.includes(area);
                            return (
                              <button
                                key={area}
                                type="button"
                                onClick={() => toggleReviewArea(area)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition ${
                                  isSelected
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-xs'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <div
                                  className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                                    isSelected
                                      ? 'bg-indigo-600 border-indigo-600 text-white'
                                      : 'border-slate-300 bg-white'
                                  }`}
                                >
                                  {isSelected && <Check className="w-2.5 h-2.5" />}
                                </div>
                                <span>{area}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Payment Model */}
                      <div className="space-y-3 pt-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Review Payment Model
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setPaymentModel('PREPAID')}
                            className={`p-4 rounded-xl border text-left transition ${
                              paymentModel === 'PREPAID'
                                ? 'bg-indigo-50/70 border-indigo-300 text-indigo-900 shadow-sm'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  paymentModel === 'PREPAID'
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {paymentModel === 'PREPAID' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                              </div>
                              <span className="font-bold text-sm text-slate-900">Prepaid Review</span>
                            </div>
                            <p className="text-xs text-slate-500 pl-6">
                              Pay upfront before expert evaluation begins. Guaranteed fastest turnaround.
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentModel('POSTPAID')}
                            className={`p-4 rounded-xl border text-left transition ${
                              paymentModel === 'POSTPAID'
                                ? 'bg-indigo-50/70 border-indigo-300 text-indigo-900 shadow-sm'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <div
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  paymentModel === 'POSTPAID'
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {paymentModel === 'POSTPAID' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                              </div>
                              <span className="font-bold text-sm text-slate-900">Postpaid Review</span>
                            </div>
                            <p className="text-xs text-slate-500 pl-6">
                              Pay after evaluation is completed to unlock scores and comprehensive feedback report.
                            </p>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Pre-Submission Summary Card */}
                    <div className="p-6 sm:p-8 rounded-2xl bg-white border border-indigo-200 shadow-md space-y-6">
                      <div className="border-b border-slate-100 pb-4">
                        <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                          <span>Review Your Submission Summary</span>
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Verify all project information before submitting to expert evaluators.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-400 block mb-1 font-bold uppercase text-[10px]">
                            Project Title
                          </span>
                          <span className="font-bold text-slate-900 text-sm">{title || '—'}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-400 block mb-1 font-bold uppercase text-[10px]">
                            Hackathon
                          </span>
                          <span className="font-bold text-indigo-600">{hackathonName || '—'}</span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-400 block mb-1 font-bold uppercase text-[10px]">
                            Submission Type & Categories
                          </span>
                          <span className="font-medium text-slate-800">
                            {submissionType} &bull; {categories.join(', ') || 'None selected'}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-400 block mb-1 font-bold uppercase text-[10px]">
                            Team Members
                          </span>
                          <span className="font-medium text-slate-800">
                            {teamMembers.length} Member{teamMembers.length > 1 ? 's' : ''} ({teamMembers.map((m) => m.name || 'Unnamed').join(', ')})
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-400 block mb-1 font-bold uppercase text-[10px]">
                            Idea Validation
                          </span>
                          <span className={`font-bold ${ideaValidationRequired ? 'text-emerald-600' : 'text-slate-400'}`}>
                            {ideaValidationRequired
                              ? `✓ Requested (${validationCriteria.length} areas)`
                              : 'Not Requested'}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                          <span className="text-slate-400 block mb-1 font-bold uppercase text-[10px]">
                            Payment Model
                          </span>
                          <span className="font-bold text-indigo-600">{paymentModel}</span>
                        </div>
                      </div>

                      {/* Final Action Buttons */}
                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back</span>
                        </button>

                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleSubmit(false)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition disabled:opacity-50"
                          >
                            <Save className="w-4 h-4" />
                            <span>Save as Draft</span>
                          </button>

                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleSubmit(true)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>{loadingText || 'Processing...'}</span>
                              </>
                            ) : (
                              <>
                                <Send className="w-4 h-4" />
                                <span>Submit for Review &rarr;</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
