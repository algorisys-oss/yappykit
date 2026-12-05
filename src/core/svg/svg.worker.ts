import { serve } from '../workers/once';
import { svgJob, type SvgReply, type SvgRequest } from './jobs';

/** Parse, inspect, optimise or resize one SVG off the main thread. */
serve<SvgRequest, SvgReply>(svgJob);
