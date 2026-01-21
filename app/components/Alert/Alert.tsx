import React from "react";
import { AlertType } from "@/lib/types/alert_types";
import { Info, CircleCheck, TriangleAlert, CircleX } from 'lucide-react';

const getAlertIcon = (type: AlertType): React.ReactNode => {
  switch (type) {
    case AlertType.INFO:
      return <Info className="w-6 h-6" />;
    case AlertType.SUCCESS:
      return <CircleCheck className="w-6 h-6" />;
    case AlertType.WARNING:
      return <TriangleAlert className="w-6 h-6" />;
    case AlertType.ERROR:
      return <CircleX className="w-6 h-6" />;
    default:
      return <CircleX className="w-6 h-6" />;
  }
};

const Alert = ( {error, type}: {error: string, type: AlertType} ) => {
  
  return (
    <div role="alert" className={`alert alert-${String(type)}`}>
      {getAlertIcon(type)}
      <span>{error}</span>
    </div>
  );
};

export default Alert;