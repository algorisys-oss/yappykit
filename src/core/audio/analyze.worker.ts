import { serve } from '../workers/once';
import { analyzeAudio, type AudioInput, type AudioStats } from './analyze';

/** Every sample of a file, once: tens of millions of iterations for a long one. */
serve<AudioInput, AudioStats>(analyzeAudio);
