import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FiCheckCircle, FiArrowRight, FiFlag, FiLock } from "react-icons/fi";
import api from "../../api/axios";
import { PageLoader } from "../../components/Loaders";
import { EmptyState } from "../../components/Feedback";
import CandidateCard from "../../components/CandidateCard";
import Modal from "../../components/Modal";
import BallotSeal from "../../components/BallotSeal";
import CountdownTimer from "../../components/CountdownTimer";

// A student casts one vote PER POSITION within an election — so an election
// with President, Secretary and Treasurer races gets up to three separate
// votes, each confirmed and submitted independently. Already-voted positions
// are locked and shown as completed; only remaining positions are votable.
const VotingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(location.state?.electionId || "");
  const [candidates, setCandidates] = useState([]);
  const [voteStatus, setVoteStatus] = useState(null); // { allPositions, votedPositions, remainingPositions, hasVotedAll }
  const [selections, setSelections] = useState({}); // { [position]: candidate }
  const [receipts, setReceipts] = useState({}); // { [position]: receipt }
  const [manifestoCandidate, setManifestoCandidate] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null); // { position, candidate }
  const [loading, setLoading] = useState(true);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const { data } = await api.get("/dashboard/student");
        const active = data.elections.filter((e) => e.status === "active");
        setElections(active);
        if (!selectedElection && active.length) setSelectedElection(active[0].id);
      } catch (err) {
        toast.error("Failed to load elections");
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadElectionData = async (electionId) => {
    setCandidatesLoading(true);
    try {
      const [candRes, statusRes] = await Promise.all([
        api.get("/candidates", { params: { election: electionId } }),
        api.get(`/votes/status/${electionId}`),
      ]);
      setCandidates(candRes.data.candidates);
      setVoteStatus(statusRes.data);
      setSelections({});
    } catch (err) {
      toast.error("Failed to load candidates");
    } finally {
      setCandidatesLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedElection) return;
    setReceipts({});
    loadElectionData(selectedElection);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedElection]);

  const currentElection = useMemo(
    () => elections.find((e) => e.id === selectedElection),
    [elections, selectedElection]
  );

  const grouped = useMemo(() => {
    return candidates.reduce((acc, c) => {
      if (!acc[c.position]) acc[c.position] = [];
      acc[c.position].push(c);
      return acc;
    }, {});
  }, [candidates]);

  const handleConfirmVote = async () => {
    if (!confirmTarget) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/votes", {
        electionId: selectedElection,
        candidateId: confirmTarget.candidate._id,
      });
      setReceipts((prev) => ({ ...prev, [confirmTarget.position]: data.receipt }));
      setVoteStatus((prev) => ({
        ...prev,
        votedPositions: [...prev.votedPositions, confirmTarget.position],
        remainingPositions: prev.remainingPositions.filter((p) => p !== confirmTarget.position),
        hasVotedAll: prev.remainingPositions.length === 1, // this was the last one
      }));
      toast.success(`Vote cast for ${confirmTarget.position}!`);
      setConfirmTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cast vote");
      setConfirmTarget(null);
      // Resync in case another tab/session already voted for this position
      loadElectionData(selectedElection);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading elections" />;

  if (elections.length === 0) {
    return (
      <EmptyState
        icon={FiFlag}
        title="No active elections"
        message="There's nothing open for voting right now. Check back when an election starts."
      />
    );
  }

  const allDone = voteStatus?.hasVotedAll && voteStatus.allPositions.length > 0;

  return (
    <div className="space-y-6">
      {elections.length > 1 && (
        <select
          value={selectedElection}
          onChange={(e) => setSelectedElection(e.target.value)}
          className="input-field sm:max-w-xs"
        >
          {elections.map((e) => (
            <option key={e.id} value={e.id}>{e.title}</option>
          ))}
        </select>
      )}

      {currentElection && (
        <div className="glass-panel flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">{currentElection.title}</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{currentElection.description}</p>
          </div>
          <CountdownTimer target={currentElection.endDate} label="Closes in" compact />
        </div>
      )}

      {candidatesLoading ? (
        <PageLoader label="Loading candidates" />
      ) : allDone ? (
        <div className="mx-auto flex max-w-md flex-col items-center py-8 text-center animate-fade-in">
          <BallotSeal size={88} animated />
          <h2 className="mt-6 font-display text-2xl font-bold text-ink-900 dark:text-white">
            You've voted in every race!
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Thanks for participating in <span className="font-semibold">{currentElection?.title}</span>.
          </p>
          {Object.keys(receipts).length > 0 && (
            <div className="glass-panel mt-6 w-full space-y-3 p-4 text-left">
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Vote Receipts (this session)</p>
              {Object.entries(receipts).map(([position, receipt]) => (
                <div key={position}>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">{position}</p>
                  <p className="break-all font-mono text-xs text-brand-500">{receipt}</p>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => navigate("/student/dashboard")} className="btn-primary mt-8">
            Back to Dashboard <FiArrowRight />
          </button>
        </div>
      ) : (
        <>
          {Object.entries(grouped).map(([position, list]) => {
            const alreadyVoted = voteStatus?.votedPositions.includes(position);
            const selected = selections[position];

            return (
              <div key={position}>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {position}
                  </h3>
                  {alreadyVoted && (
                    <span className="badge-active">
                      <FiCheckCircle size={12} /> Vote recorded
                    </span>
                  )}
                </div>

                {alreadyVoted ? (
                  <div className="glass-panel flex items-center gap-3 p-4 text-sm text-slate-500 dark:text-slate-400">
                    <FiLock className="text-accent-emerald" />
                    You've already cast your vote for {position} in this election.
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" role="radiogroup" aria-label={position}>
                      {list.map((c) => (
                        <CandidateCard
                          key={c._id}
                          candidate={c}
                          selectable
                          selected={selected?._id === c._id}
                          onSelect={(cand) => setSelections((prev) => ({ ...prev, [position]: cand }))}
                          onViewManifesto={setManifestoCandidate}
                        />
                      ))}
                    </div>
                    <div className="mt-3 flex justify-end">
                      <button
                        disabled={!selected}
                        onClick={() => setConfirmTarget({ position, candidate: selected })}
                        className="btn-primary !px-5 !py-2 text-sm"
                      >
                        <FiCheckCircle /> Vote for {position}
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </>
      )}

      <Modal open={!!confirmTarget} onClose={() => setConfirmTarget(null)} title="Confirm Your Vote" size="sm">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          You are about to vote for <span className="font-semibold text-ink-900 dark:text-white">{confirmTarget?.candidate?.name}</span> for{" "}
          <span className="font-semibold">{confirmTarget?.position}</span>. This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={() => setConfirmTarget(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleConfirmVote} disabled={submitting} className="btn-primary">
            {submitting ? "Casting..." : "Confirm Vote"}
          </button>
        </div>
      </Modal>

      <Modal open={!!manifestoCandidate} onClose={() => setManifestoCandidate(null)} title={manifestoCandidate?.name} size="md">
        <p className="text-sm font-semibold text-brand-500">{manifestoCandidate?.position}</p>
        <p className="mt-3 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{manifestoCandidate?.manifesto}</p>
      </Modal>
    </div>
  );
};

export default VotingPage;
