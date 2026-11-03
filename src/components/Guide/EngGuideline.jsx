import React from 'react';
import {Link} from 'react-router-dom';
import { 
  CheckCircle, 
  FileText, 
  UploadCloud, 
  Search, 
  MessageSquare, 
  Lock, 
  ArrowLeft 
} from 'lucide-react';

export default function EngGuideline() {
  const steps = [
    {
      number: "1",
      title: "Verify your details",
      description: 'Select "Submit a case". Enter your student registration number, full name, email, and contact number. Enter the verification code sent to your email. No student account is required.',
      icon: <CheckCircle className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "2",
      title: "Describe your concern",
      description: "Choose Complaint or Grievance. Add a subject and explain what happened, including relevant dates, locations, and the outcome you are seeking.",
      icon: <FileText className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "3",
      title: "Add evidence and submit",
      description: 'Upload relevant supporting files if available. Review your details before selecting "Submit case". Keep the case reference number shown after submission.',
      icon: <UploadCloud className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "4",
      title: "Track your case",
      description: 'Select "Track my case". Enter your case reference and the email used for submission. Verify the access code to view the status, current reviewer, and updates.',
      icon: <Search className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "5",
      title: "Messages and feedback",
      description: "Reply to the reviewing team and attach further evidence from your case page. After a decision, you can provide feedback or request reopening with a reason.",
      icon: <MessageSquare className="w-5 h-5 text-indigo-600" />
    },
    {
      number: "6",
      title: "Staff access and privacy",
      description: 'Authorized staff use "Staff login" with their username and password. Students do not use this login. Keep your access codes private and share only information relevant to the case.',
      icon: <Lock className="w-5 h-5 text-indigo-600" />
    }
  ];

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 text-justify">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:px-12">
        
        {/* Header / Logo Section */}
        <div className="flex items-center space-x-4 mb-8">
          <div>
           
            <h3 className="text-3xl font-bold text-gray-900">User guidelines</h3>
            <p className="text-xs text-gray-500">How to use the student complaint and grievance system</p>
          </div>
        </div>

        {/* Back Button & Language Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-8 border-b border-gray-100 gap-4">
          <Link to="/" className="inline-flex items-center text-xs font-medium !text-indigo-600 hover:text-indigo-500">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to home
          </Link>
          
          <div className="flex items-center space-x-4 text-xs font-medium">
            <Link to="/englishGuide" className="text-indigo-600 border-b-2 border-indigo-600 pb-1 cursor-pointer">English</Link>
            <Link to="/sinhalaGuide" className="text-gray-400 hover:text-gray-600 cursor-pointer">සිංහල</Link>
            <Link to="/tamilGuide" className="text-gray-400 hover:text-gray-600 cursor-pointer">தமிழ்</Link>
          </div>
        </div>

        {/* Steps List */}
        <div className="space-y-6">
          {steps.map((step, index) => (
            <div key={index} className="flex items-start space-x-4">
              <div className="flex-shrink-0 mt-1">
                <div className="w-9 h-9 rounded-full bg-indigo-50 flex items-center justify-center border border-indigo-100">
                  {step.icon}
                </div>
              </div>
              <div>
                
                <h3 className="text-sm font-semibold text-gray-900">
                  {step.number}. {step.title}
                </h3>
                
                <p className="mt-1 text-xs text-gray-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}