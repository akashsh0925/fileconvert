import { execFile } from 'child_process'
import { promisify } from 'util'

const execFileAsync = promisify(execFile)

const AUDIO_FORMATS = ['mp3', 'wav', 'flac', 'aac', 'm4a', 'ogg', 'wma', 'aif', 'aiff']
const VIDEO_FORMATS = ['mp4', 'mov', 'avi', 'webm', 'mkv', 'flv', 'wmv', 'm4v']

function buildArgs(inputPath, outputPath, inputFormat, outputFormat) {
  const args = ['-i', inputPath, '-y']

  const isAudioIn  = AUDIO_FORMATS.includes(inputFormat)
  const isVideoIn  = VIDEO_FORMATS.includes(inputFormat)
  const isAudioOut = AUDIO_FORMATS.includes(outputFormat)

  if (isVideoIn && isAudioOut) {
    // Extract audio from video
    args.push('-vn')
  }

  // Format-specific encoding options
  if (outputFormat === 'mp3') {
    args.push('-codec:a', 'libmp3lame', '-q:a', '2')
  } else if (outputFormat === 'aac' || outputFormat === 'm4a') {
    args.push('-codec:a', 'aac', '-b:a', '192k')
  } else if (outputFormat === 'flac') {
    args.push('-codec:a', 'flac')
  } else if (outputFormat === 'wav') {
    args.push('-codec:a', 'pcm_s16le')
  } else if (outputFormat === 'ogg') {
    args.push('-codec:a', 'libvorbis', '-q:a', '4')
  } else if (outputFormat === 'mp4') {
    args.push('-codec:v', 'libx264', '-crf', '23', '-preset', 'fast', '-codec:a', 'aac')
  } else if (outputFormat === 'webm') {
    args.push('-codec:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-codec:a', 'libopus')
  } else if (outputFormat === 'gif') {
    args.push('-vf', 'fps=10,scale=480:-1:flags=lanczos', '-loop', '0')
  }

  args.push(outputPath)
  return args
}

export async function processFFmpeg(inputPath, outputPath, inputFormat, outputFormat) {
  const args = buildArgs(inputPath, outputPath, inputFormat, outputFormat)
  await execFileAsync('ffmpeg', args, { timeout: 5 * 60 * 1000 })
}
