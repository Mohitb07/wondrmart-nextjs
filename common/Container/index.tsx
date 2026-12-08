import React from "react";

interface ContainerProps {
  children: React.ReactNode;
  styles?: string;
}

const Container: React.FC<ContainerProps> = ({ children, styles = "" }) => {
  return (
    <div className={`mx-auto w-full max-w-8xl px-4 sm:px-6 lg:px-8 ${styles}`}>
      {children}
    </div>
  );
};

export default Container;
