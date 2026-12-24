import React from 'react';
export const Loading = ({ text = 'Loading…' }) => <div className="state-box" role="status"><span className="spinner" />{text}</div>;
export const ErrorBox = ({ message, onRetry }) => <div className="state-box error" role="alert"><p>{message}</p>{onRetry && <button className="btn btn-ghost" onClick={onRetry}>Try again</button>}</div>;
export const Empty = ({ title, text, children }) => <div className="state-box"><h3>{title}</h3><p>{text}</p>{children}</div>;
