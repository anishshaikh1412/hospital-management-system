import IssueProfile from './IssueProfile';

const IssueItem = ({ issue, onIssueUpdated }) => {
  return <IssueProfile issue={issue} onIssueUpdated={onIssueUpdated} />;
};

export default IssueItem;
